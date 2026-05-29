import { asyncHandler } from '../middleware/asyncHandler.js';
import { employeeService } from '../services/employeeService.js';

/** @param {{ service?: typeof employeeService }} [deps] */
export function createEmployeeController({ service = employeeService } = {}) {
  return {
    list: asyncHandler(async (req, res) => {
      const result = await service.listEmployees(req.query);
      res.json(result);
    }),

    getById: asyncHandler(async (req, res) => {
      const employee = await service.getEmployee(req.params.id);
      res.json(employee);
    }),

    create: asyncHandler(async (req, res) => {
      const employee = await service.createEmployee(req.body);
      res.status(201).json(employee);
    }),

    update: asyncHandler(async (req, res) => {
      const employee = await service.updateEmployee(req.params.id, req.body);
      res.json(employee);
    }),

    remove: asyncHandler(async (req, res) => {
      await service.deleteEmployee(req.params.id);
      res.status(204).send();
    }),
  };
}

export const employeeController = createEmployeeController();
