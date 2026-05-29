import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';

describe('connectDatabase', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
  }, 60_000);

  afterEach(async () => {
    await disconnectDatabase();
  });

  afterAll(async () => {
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('connects to MongoDB and returns an active connection', async () => {
    const connection = await connectDatabase(mongoServer.getUri());

    expect(connection.readyState).toBe(1);
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('reuses an existing connection when already connected', async () => {
    const uri = mongoServer.getUri();
    await connectDatabase(uri);
    const second = await connectDatabase(uri);

    expect(second.readyState).toBe(1);
  });

  it('disconnects cleanly', async () => {
    await connectDatabase(mongoServer.getUri());
    await disconnectDatabase();

    expect(mongoose.connection.readyState).toBe(0);
  });
});
