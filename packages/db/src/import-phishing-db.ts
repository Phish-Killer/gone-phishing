import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { performance } from 'node:perf_hooks';
import { prisma } from '@project/db';

const files = [
  new URL('../data/phishing-domains-ACTIVE.txt', import.meta.url),
  new URL('../data/phishing-links-ACTIVE.txt', import.meta.url),
];

const scoreId = 'phishing-db-safety-score';
const batchSize = 1000;

// Use a conservative cutoff below PostgreSQL's reported 2,704-byte
// index-entry limit, because the index entry includes overhead.
const maxUrlBytes = 2600;

async function importFile(file: URL, safetyScoreId: string) {
  const lines = createInterface({
    input: createReadStream(file),
    crlfDelay: Infinity,
  });

  let batch: string[] = [];
  let insertedCount = 0;
  let skippedOversizedCount = 0;
  let lineNumber = 0;

  async function flush() {
    if (batch.length === 0) return;

    const result = await prisma.url.createMany({
      data: batch.map((normalizedURL) => ({
        normalizedURL,
        safetyScoreId,
      })),
      skipDuplicates: true,
    });

    insertedCount += result.count;
    batch = [];
  }

  for await (const line of lines) {
    lineNumber++;

    const normalizedURL = line.trim();
    if (!normalizedURL) continue;

    // Measure UTF-8 bytes, since JavaScript string length counts characters.
    const byteLength = Buffer.byteLength(normalizedURL, 'utf8');

    if (byteLength > maxUrlBytes) {
      skippedOversizedCount++;
      continue;
    }

    batch.push(normalizedURL);

    if (batch.length >= batchSize) {
      await flush();
    }
  }

  // Insert the final batch if it contains fewer than batchSize entries.
  await flush();

  return { insertedCount, skippedOversizedCount };
}

async function main() {
  const startedAt = performance.now();

  const safetyScore = await prisma.safetyScore.upsert({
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

  let totalInserted = 0;
  let totalSkippedOversized = 0;

  for (const [index, file] of files.entries()) {
    console.log(`Importing feed ${index + 1}/${files.length}...`);

    const result = await importFile(file, safetyScore.id);
    totalInserted += result.insertedCount;
    totalSkippedOversized += result.skippedOversizedCount;

    console.log(
      `Feed ${index + 1} complete: ` +
        `${result.insertedCount.toLocaleString()} inserted, ` +
        `${result.skippedOversizedCount.toLocaleString()} oversized entries skipped.`,
    );
  }

  const elapsedSeconds = ((performance.now() - startedAt) / 1000).toFixed(1);

  console.log(
    `Import finished in ${elapsedSeconds}s: ` +
      `${totalInserted.toLocaleString()} rows inserted; ` +
      `${totalSkippedOversized.toLocaleString()} oversized entries skipped.`,
  );
}

try {
  await main();
} catch (error) {
  console.error('Phishing database import failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
