import path from 'path';
import { fileURLToPath } from 'url';
import { loadConfig } from '../src/config/index.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import { Employee } from '../src/models/Employee.js';
import { buildEmployeeBatch } from './seedData.js';

const DEFAULT_COUNT = 10_000;
const DEFAULT_BATCH_SIZE = 2_500;
const DEFAULT_PARALLEL = 4;

/**
 * @param {{
 *   count?: number;
 *   batchSize?: number;
 *   parallel?: number;
 *   mongoUri?: string;
 *   reset?: boolean;
 *   disconnect?: boolean;
 * }} [options]
 */
export async function runSeed({
  count = DEFAULT_COUNT,
  batchSize = DEFAULT_BATCH_SIZE,
  parallel = DEFAULT_PARALLEL,
  mongoUri = process.env.MONGODB_URI || loadConfig().mongodbUri,
  reset = true,
  disconnect = false,
} = {}) {
  await connectDatabase(mongoUri);

  const existing = await Employee.countDocuments();

  if (!reset && existing >= count) {
    const result = { inserted: 0, total: existing, elapsedMs: 0, skipped: true };
    if (disconnect) await disconnectDatabase();
    return result;
  }

  if (reset) {
    await Employee.deleteMany({});
  }

  const started = performance.now();
  let inserted = 0;
  const waveSize = batchSize * parallel;

  for (let offset = 0; offset < count; offset += waveSize) {
    const jobs = [];

    for (let lane = 0; lane < parallel; lane += 1) {
      const start = offset + lane * batchSize;
      if (start >= count) break;

      const size = Math.min(batchSize, count - start);
      const docs = buildEmployeeBatch(start, size);

      jobs.push(
        Employee.collection.insertMany(docs, { ordered: false }).then((result) => {
          inserted += result.insertedCount ?? docs.length;
        }),
      );
    }

    await Promise.all(jobs);
  }

  const elapsedMs = Math.round(performance.now() - started);
  const total = await Employee.countDocuments();

  if (disconnect) {
    await disconnectDatabase();
  }

  return { inserted, total, elapsedMs, skipped: false };
}

async function main() {
  const count = Number(process.env.SEED_COUNT) || DEFAULT_COUNT;
  const result = await runSeed({ count, disconnect: true });

  console.log(
    `[seed] ${result.skipped ? 'skipped' : 'complete'} total=${result.total} inserted=${result.inserted} elapsed=${result.elapsedMs}ms`,
  );
}

const isMain =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);

if (isMain) {
  main().catch((error) => {
    console.error('[seed] failed:', error.message);
    process.exit(1);
  });
}
