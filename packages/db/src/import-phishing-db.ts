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

async function importFile(file: URL, safetyScoreId: string) {
  const lines = createInterface({
    input: createReadStream(file),
    crlfDelay: Infinity,
  });

  let batch: string[] = [];
  let insertedCount = 0;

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
    const normalizedURL = line.trim();
    if (!normalizedURL) continue;

    batch.push(normalizedURL);

    if (batch.length >= batchSize) {
      await flush();
    }
  }

  await flush();
  return insertedCount;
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

  let insertedCount = 0;

  for (const [index, file] of files.entries()) {
    console.log(`Importing feed ${index + 1}/${files.length}...`);
    insertedCount += await importFile(file, safetyScore.id);
  }

  const elapsedSeconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  console.log(`Import finished in ${elapsedSeconds}s: ${insertedCount.toLocaleString()} rows inserted.`);
}

try {
  await main();
} catch (error) {
  console.error('Phishing database import failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
