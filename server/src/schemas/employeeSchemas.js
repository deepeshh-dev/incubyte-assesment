import mongoose from 'mongoose';
import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .trim()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), {
    message: 'Invalid employee id',
  });

const rosterFields = {
  fullName: z.string().trim().min(1, 'Full name is required').max(200),
  jobTitle: z.string().trim().min(1, 'Job title is required').max(120),
  country: z.string().trim().min(1, 'Country is required').max(80),
  salary: z.coerce.number().min(0, 'Salary cannot be negative'),
  department: z.string().trim().min(1, 'Department is required').max(120),
};

export const createEmployeeSchema = z.object(rosterFields);

export const updateEmployeeSchema = z
  .object({
    fullName: rosterFields.fullName.optional(),
    jobTitle: rosterFields.jobTitle.optional(),
    country: rosterFields.country.optional(),
    salary: rosterFields.salary.optional(),
    department: rosterFields.department.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required to update',
  });

export const listEmployeesQuerySchema = z.object({
  search: z.string().trim().optional(),
  country: z.string().trim().optional(),
  department: z.string().trim().optional(),
  jobTitle: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['fullName', 'jobTitle', 'country', 'salary', 'department', 'createdAt', 'updatedAt'])
    .default('fullName'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const employeeIdParamSchema = z.object({
  id: objectIdSchema,
});
