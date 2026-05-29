import mongoose from 'mongoose';

const DEFAULT_OPTIONS = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5_000,
  socketTimeoutMS: 45_000,
};

/**
 * @param {string} uri
 * @param {import('mongoose').ConnectOptions} [options]
 * @returns {Promise<import('mongoose').Connection>}
 */
export async function connectDatabase(uri, options = {}) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, { ...DEFAULT_OPTIONS, ...options });

  const { connection } = mongoose;

  connection.on('error', (error) => {
    console.error('[db] connection error:', error.message);
  });

  connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  return connection;
}

/** @returns {Promise<void>} */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
}
