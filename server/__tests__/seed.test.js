import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { runSeed } from '../scripts/seed.js';
import { loadNameLists } from '../scripts/seedData.js';
import { disconnectDatabase } from '../src/db/connect.js';
import { Employee } from '../src/models/Employee.js';

describe('runSeed', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
  }, 60_000);

  afterEach(async () => {
    if (mongoose.connection.readyState !== 0) {
      await Employee.deleteMany({});
      await disconnectDatabase();
    }
  });

  it('loads name lists from data files', () => {
    const { firstNames, lastNames } = loadNameLists();
    expect(firstNames.length).toBeGreaterThan(50);
    expect(lastNames.length).toBeGreaterThan(50);
  });

  it('seeds employees and is idempotent when reset is false', async () => {
    const uri = mongoServer.getUri();

    const first = await runSeed({ count: 500, batchSize: 250, parallel: 2, mongoUri: uri, reset: true });
    expect(first.total).toBe(500);
    expect(first.skipped).toBe(false);

    const second = await runSeed({ count: 500, batchSize: 250, parallel: 2, mongoUri: uri, reset: false });
    expect(second.skipped).toBe(true);
    expect(second.total).toBe(500);
    expect(second.inserted).toBe(0);
  });

  it('reseeds cleanly when reset is true', async () => {
    const uri = mongoServer.getUri();

    await runSeed({ count: 200, mongoUri: uri, reset: true });
    await runSeed({ count: 300, mongoUri: uri, reset: true });

    expect(await Employee.countDocuments()).toBe(300);
  });

  it('bulk-inserts 2,000 records via parallel batches', async () => {
    const uri = mongoServer.getUri();
    const result = await runSeed({
      count: 2_000,
      batchSize: 500,
      parallel: 4,
      mongoUri: uri,
      reset: true,
    });

    expect(result.total).toBe(2_000);
    expect(result.elapsedMs).toBeLessThan(5_000);
  }, 60_000);
});
