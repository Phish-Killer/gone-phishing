import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { prisma } from '@project/db';

const files = [
  new URL('../data/phishing-domains-ACTIVE.txt', import.meta.url),
  new URL('../data/phishing-links-ACTIVE.txt', import.meta.url),
];

const scoreId = 'phishing-db-safety-score';
const insertBatchSize = 5000;
const deleteBatchSize = 500;

async function readRecords(): Promise<string[]> {
  const values = new Set<string>();

  for (const [index, file] of files.entries()) {
    console.log(`Reading feed ${index + 1}/${files.length}...`);

    const contents = await readFile(file, 'utf8');
    let nonEmptyLines = 0;

    for (const line of contents.split(/\r?\n/)) {
      const value = line.trim();

      if (value) {
        values.add(value);
        nonEmptyLines++;
      }
    }

    console.log(
      `Read feed ${index + 1}/${files.length}: ` +
        `${nonEmptyLines.toLocaleString()} non-empty lines; ` +
        `${values.size.toLocaleString()} unique entries across feeds.`,
    );
  }

  return [...values];
}

async function importPhishingDB() {
  const startedAt = performance.now();
  const values = await readRecords();
  const incomingSet = new Set(values);

  console.log(`Loaded ${values.length.toLocaleString()} unique entries.`);

  const result = await prisma.$transaction(
    async (tx) => {
      console.log('Preparing database sync...');

      const safetyScore = await tx.safetyScore.upsert({
        where: { id: scoreId },
        update: {
          label: 'known-phishing',
          levelOfRisk: 100,
        },
        create: {
          id: scoreId,
          label: 'known-phishing',
          levelOfRisk: 100,
        },
      });

      const existingRows = await tx.url.findMany({
        where: { safetyScoreId: safetyScore.id },
        select: { normalizedURL: true },
      });

      const existingSet = new Set(
        existingRows.map((row) => row.normalizedURL),
      );

      const toInsert = values.filter((value) => !existingSet.has(value));
      const toDelete = [...existingSet].filter(
        (value) => !incomingSet.has(value),
      );

      console.log(
        `Sync plan: ${toInsert.length.toLocaleString()} to add, ` +
          `${toDelete.length.toLocaleString()} to remove, ` +
          `${(values.length - toInsert.length).toLocaleString()} already present.`,
      );

      let deletedCount = 0;
      const deleteBatches = Math.ceil(toDelete.length / deleteBatchSize);

      for (let i = 0; i < toDelete.length; i += deleteBatchSize) {
        const batch = toDelete.slice(i, i + deleteBatchSize);

        const result = await tx.url.deleteMany({
          where: {
            safetyScoreId: safetyScore.id,
            normalizedURL: { in: batch },
          },
        });

        deletedCount += result.count;

        console.log(
          `Removed batch ${Math.floor(i / deleteBatchSize) + 1}/${deleteBatches} ` +
            `(${deletedCount.toLocaleString()} rows removed so far).`,
        );
      }

      let insertedCount = 0;
      const insertBatches = Math.ceil(toInsert.length / insertBatchSize);

      for (let i = 0; i < toInsert.length; i += insertBatchSize) {
        const batch = toInsert.slice(i, i + insertBatchSize);

        const result = await tx.url.createMany({
          data: batch.map((normalizedURL) => ({
            normalizedURL,
            safetyScoreId: safetyScore.id,
          })),
          skipDuplicates: true,
        });

        insertedCount += result.count;

        console.log(
          `Inserted batch ${Math.floor(i / insertBatchSize) + 1}/${insertBatches} ` +
            `(${insertedCount.toLocaleString()} rows inserted so far).`,
        );
      }

      return {
        insertedCount,
        deletedCount,
        alreadyPresentCount: values.length - toInsert.length,
        skippedCount: toInsert.length - insertedCount,
      };
    },
    {
      maxWait: 10_000,
      timeout: 120_000,
    },
  );

  const elapsedSeconds = ((performance.now() - startedAt) / 1000).toFixed(1);

  console.log(
    `Sync committed in ${elapsedSeconds}s: ` +
      `${result.insertedCount.toLocaleString()} inserted, ` +
      `${result.deletedCount.toLocaleString()} removed, ` +
      `${result.alreadyPresentCount.toLocaleString()} already present, ` +
      `${result.skippedCount.toLocaleString()} skipped as duplicates.`,
  );
}

try {
  await importPhishingDB();
} catch (error) {
  console.error('Phishing database import failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
