import { jest } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Employee } from '../src/models/Employee.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import {
  createInsightsRepository,
  insightsRepository,
} from '../src/repositories/insightsRepository.js';

const analyticsSeed = [
  { fullName: 'A One', jobTitle: 'Engineer', country: 'US', salary: 50_000, department: 'Eng' },
  { fullName: 'A Two', jobTitle: 'Engineer', country: 'US', salary: 100_000, department: 'Eng' },
  { fullName: 'B One', jobTitle: 'Designer', country: 'US', salary: 80_000, department: 'Design' },
  { fullName: 'C One', jobTitle: 'Engineer', country: 'UK', salary: 60_000, department: 'Eng' },
  { fullName: 'C Two', jobTitle: 'Manager', country: 'UK', salary: 90_000, department: 'Ops' },
];

describe('insightsRepository', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    await Employee.insertMany(analyticsSeed);
  }, 60_000);

  afterAll(async () => {
    await Employee.deleteMany({});
    await disconnectDatabase();
    await mongoServer?.stop();
  });

  it('exports a default singleton adapter', () => {
    expect(insightsRepository).toBeDefined();
    expect(typeof insightsRepository.getCountrySalaryMetrics).toBe('function');
  });

  it('supports dependency injection for mocking', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    const aggregate = jest.fn().mockReturnValue({
      allowDiskUse: jest.fn().mockReturnValue({ exec }),
    });
    const repo = createInsightsRepository({ model: { aggregate } });

    await repo.getCountrySalaryMetrics();

    expect(aggregate).toHaveBeenCalled();
    expect(exec).toHaveBeenCalled();
  });

  describe('getCountrySalaryMetrics', () => {
    it('returns min, max, and average salary per country', async () => {
      const metrics = await insightsRepository.getCountrySalaryMetrics();

      const us = metrics.find((row) => row.country === 'US');
      expect(us).toMatchObject({
        country: 'US',
        minSalary: 50_000,
        maxSalary: 100_000,
        avgSalary: 76_666.67,
        count: 3,
      });

      const uk = metrics.find((row) => row.country === 'UK');
      expect(uk).toMatchObject({
        country: 'UK',
        minSalary: 60_000,
        maxSalary: 90_000,
        avgSalary: 75_000,
        count: 2,
      });
    });
  });

  describe('getAverageSalaryByJobTitle', () => {
    it('returns average salary grouped by job title within a country', async () => {
      const rows = await insightsRepository.getAverageSalaryByJobTitle('US');

      expect(rows).toEqual(
        expect.arrayContaining([
          { jobTitle: 'Engineer', avgSalary: 75_000, count: 2 },
          { jobTitle: 'Designer', avgSalary: 80_000, count: 1 },
        ]),
      );
    });
  });

  describe('getSalaryDistribution', () => {
    it('returns histogram buckets with per-bucket stats', async () => {
      const buckets = await insightsRepository.getSalaryDistribution({
        country: 'US',
        boundaries: [0, 60_000, 90_000, 120_000],
      });

      expect(buckets.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(3);
      expect(buckets[0]).toMatchObject({
        min: expect.any(Number),
        max: expect.any(Number),
        count: expect.any(Number),
        avgSalary: expect.any(Number),
      });
    });
  });

  describe('getAutoSalaryDistribution', () => {
    it('uses $bucketAuto for dynamic binning', async () => {
      const buckets = await insightsRepository.getAutoSalaryDistribution({
        country: 'US',
        bucketCount: 3,
      });

      expect(buckets.length).toBeGreaterThan(0);
      expect(buckets.reduce((sum, b) => sum + b.count, 0)).toBe(3);
    });
  });
});
