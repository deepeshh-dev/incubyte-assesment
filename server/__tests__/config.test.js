import { loadConfig } from '../src/config/index.js';

describe('loadConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('returns parsed configuration with defaults when optional vars are omitted', () => {
    delete process.env.MONGODB_URI;
    process.env.PORT = '4000';

    const config = loadConfig();

    expect(config).toEqual({
      port: 4000,
      mongodbUri: 'mongodb://127.0.0.1:27017/salary_management',
      nodeEnv: 'test',
    });
  });

  it('uses MONGODB_URI when provided', () => {
    process.env.MONGODB_URI = 'mongodb://custom:27017/hr_db';

    const config = loadConfig();

    expect(config.mongodbUri).toBe('mongodb://custom:27017/hr_db');
  });
});
