import { MongoMemoryServer } from 'mongodb-memory-server';
import { Employee } from '../src/models/Employee.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import { insightsRepository } from '../src/repositories/insightsRepository.js';

const COUNTRIES = ['US', 'UK', 'DE', 'IN', 'CA'];
const TITLES = ['Engineer', 'Designer', 'Manager', 'Analyst'];

function buildBulkEmployees(count) {
  return Array.from({ length: count }, (_, index) => ({
    fullName: `Employee ${index}`,
    jobTitle: TITLES[index % TITLES.length],
    country: COUNTRIES[index % COUNTRIES.length],
    salary: 40_000 + (index % 120) * 1_500,
    department: 'Operations',
  }));
}

describe('insights aggregation performance', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    await Employee.insertMany(buildBulkEmployees(2_000));
  }, 120_000);

  afterAll(async () => {
    await Employee.deleteMany({});
    await disconnectDatabase();
    await mongoServer?.stop();
  });

  it('runs country metrics + bucket histogram under 500ms', async () => {
    const start = performance.now();

    await Promise.all([
      insightsRepository.getCountrySalaryMetrics(),
      insightsRepository.getSalaryDistribution({
        country: 'US',
        boundaries: [0, 60_000, 90_000, 120_000, 150_000, 200_000],
      }),
      insightsRepository.getAutoSalaryDistribution({ country: 'US', bucketCount: 8 }),
    ]);

    expect(performance.now() - start).toBeLessThan(500);
  });
});
