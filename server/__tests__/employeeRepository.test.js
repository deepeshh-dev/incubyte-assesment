import { jest } from '@jest/globals';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Employee } from '../src/models/Employee.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import {
  createEmployeeRepository,
  employeeRepository,
} from '../src/repositories/employeeRepository.js';

const sampleEmployees = [
  {
    fullName: 'Alice Anderson',
    jobTitle: 'Engineer',
    country: 'US',
    salary: 120_000,
    department: 'Engineering',
  },
  {
    fullName: 'Bob Baker',
    jobTitle: 'Designer',
    country: 'UK',
    salary: 80_000,
    department: 'Design',
  },
  {
    fullName: 'Charlie Chen',
    jobTitle: 'Engineer',
    country: 'US',
    salary: 95_000,
    department: 'Engineering',
  },
];

describe('employeeRepository', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    await Employee.insertMany(sampleEmployees);
  }, 60_000);

  afterAll(async () => {
    await Employee.deleteMany({});
    await disconnectDatabase();
    await mongoServer?.stop();
  });

  it('exports a default singleton adapter', () => {
    expect(employeeRepository).toBeDefined();
    expect(typeof employeeRepository.findMany).toBe('function');
  });

  it('supports dependency injection for mocking', async () => {
    const query = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      collation: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([]),
    };
    const find = jest.fn().mockReturnValue(query);
    const countDocuments = jest.fn().mockResolvedValue(0);
    const repo = createEmployeeRepository({
      model: { find, countDocuments },
    });

    await repo.findMany({ page: 1, limit: 10 });

    expect(find).toHaveBeenCalled();
    expect(countDocuments).toHaveBeenCalled();
    expect(query.lean).toHaveBeenCalled();
  });

  describe('findMany', () => {
    it('returns paginated roster results', async () => {
      const result = await employeeRepository.findMany({ page: 1, limit: 2 });

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(2);
      expect(result.totalPages).toBe(2);
    });

    it('applies case-insensitive wildcard search', async () => {
      const result = await employeeRepository.findMany({ search: 'engin', page: 1, limit: 10 });

      expect(result.total).toBe(2);
      expect(result.items.every((row) => /engineer/i.test(row.jobTitle))).toBe(true);
    });

    it('filters by exact country and department', async () => {
      const result = await employeeRepository.findMany({
        country: 'US',
        department: 'Engineering',
        page: 1,
        limit: 10,
      });

      expect(result.total).toBe(2);
      expect(result.items.every((row) => row.country === 'US')).toBe(true);
    });
  });

  describe('CRUD', () => {
    it('creates, updates, and deletes an employee', async () => {
      const created = await employeeRepository.create({
        fullName: 'Dana Diaz',
        jobTitle: 'Analyst',
        country: 'CA',
        salary: 70_000,
        department: 'Finance',
      });

      expect(created._id).toBeDefined();
      expect(created.fullName).toBe('Dana Diaz');

      const updated = await employeeRepository.updateById(created._id, {
        salary: 75_000,
      });

      expect(updated?.salary).toBe(75_000);

      const deleted = await employeeRepository.deleteById(created._id);
      expect(deleted?._id.toString()).toBe(created._id.toString());

      const missing = await employeeRepository.findById(created._id);
      expect(missing).toBeNull();
    });
  });
});
