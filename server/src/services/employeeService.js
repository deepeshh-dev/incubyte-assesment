import { NotFoundError } from '../errors/AppError.js';
import { employeeRepository } from '../repositories/employeeRepository.js';
import {
  createEmployeeSchema,
  employeeIdParamSchema,
  listEmployeesQuerySchema,
  updateEmployeeSchema,
} from '../schemas/employeeSchemas.js';
import { parseOrThrow } from '../validation/parse.js';

export { NotFoundError, ValidationError } from '../errors/AppError.js';

/** @param {{ repository?: typeof employeeRepository }} [deps] */
export function createEmployeeService({ repository = employeeRepository } = {}) {
  return {
    /** @param {Record<string, unknown>} query */
    listEmployees(query) {
      const params = parseOrThrow(listEmployeesQuerySchema, query);
      return repository.findMany(params);
    },

    /** @param {string} id */
    async getEmployee(id) {
      const { id: employeeId } = parseOrThrow(employeeIdParamSchema, { id });
      const employee = await repository.findById(employeeId);

      if (!employee) {
        throw new NotFoundError('Employee');
      }

      return employee;
    },

    /** @param {Record<string, unknown>} payload */
    async createEmployee(payload) {
      const data = parseOrThrow(createEmployeeSchema, payload);
      return repository.create(data);
    },

    /**
     * @param {string} id
     * @param {Record<string, unknown>} payload
     */
    async updateEmployee(id, payload) {
      const { id: employeeId } = parseOrThrow(employeeIdParamSchema, { id });
      const data = parseOrThrow(updateEmployeeSchema, payload);
      const employee = await repository.updateById(employeeId, data);

      if (!employee) {
        throw new NotFoundError('Employee');
      }

      return employee;
    },

    /** @param {string} id */
    async deleteEmployee(id) {
      const { id: employeeId } = parseOrThrow(employeeIdParamSchema, { id });
      const employee = await repository.deleteById(employeeId);

      if (!employee) {
        throw new NotFoundError('Employee');
      }

      return employee;
    },
  };
}

export const employeeService = createEmployeeService();
