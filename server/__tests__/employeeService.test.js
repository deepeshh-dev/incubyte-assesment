import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import {
  createEmployeeService,
  employeeService,
  NotFoundError,
  ValidationError,
} from '../src/services/employeeService.js';

describe('employeeService', () => {
  it('exports a default singleton', () => {
    expect(employeeService).toBeDefined();
    expect(typeof employeeService.listEmployees).toBe('function');
  });

  describe('with mocked repository', () => {
    const repository = {
      findMany: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn(),
      deleteById: jest.fn(),
    };
    const service = createEmployeeService({ repository });

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('lists employees with validated query params', async () => {
      repository.findMany.mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      });

      await service.listEmployees({ search: 'alice', page: '2', limit: '10' });

      expect(repository.findMany).toHaveBeenCalledWith({
        search: 'alice',
        page: 2,
        limit: 10,
        country: undefined,
        department: undefined,
        jobTitle: undefined,
        sortBy: 'fullName',
        sortOrder: 'asc',
      });
    });

    it('rejects invalid list query params', () => {
      expect(() => service.listEmployees({ page: 0 })).toThrow(ValidationError);
      expect(repository.findMany).not.toHaveBeenCalled();
    });

    it('creates an employee from validated input', async () => {
      const payload = {
        fullName: 'Jane Doe',
        jobTitle: 'Engineer',
        country: 'US',
        salary: 90_000,
        department: 'Engineering',
      };
      repository.create.mockResolvedValue({ _id: 'abc', ...payload });

      const created = await service.createEmployee(payload);

      expect(created.fullName).toBe('Jane Doe');
      expect(repository.create).toHaveBeenCalledWith(payload);
    });

    it('rejects invalid create payloads', async () => {
      await expect(
        service.createEmployee({
          fullName: '',
          jobTitle: 'Engineer',
          country: 'US',
          salary: -1,
          department: 'Engineering',
        }),
      ).rejects.toThrow(ValidationError);
    });

    it('throws NotFoundError when employee is missing', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      repository.findById.mockResolvedValue(null);

      await expect(service.getEmployee(id)).rejects.toBeInstanceOf(NotFoundError);
    });

    it('updates an employee with partial validated fields', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      repository.updateById.mockResolvedValue({
        _id: id,
        fullName: 'Jane Doe',
        jobTitle: 'Lead Engineer',
        country: 'US',
        salary: 100_000,
        department: 'Engineering',
      });

      const updated = await service.updateEmployee(id, { jobTitle: 'Lead Engineer', salary: 100_000 });

      expect(updated.jobTitle).toBe('Lead Engineer');
      expect(repository.updateById).toHaveBeenCalledWith(id, {
        jobTitle: 'Lead Engineer',
        salary: 100_000,
      });
    });

    it('deletes an employee', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      repository.deleteById.mockResolvedValue({ _id: id });

      await service.deleteEmployee(id);

      expect(repository.deleteById).toHaveBeenCalledWith(id);
    });
  });
});
