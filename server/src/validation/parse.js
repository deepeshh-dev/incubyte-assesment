import { ValidationError } from '../errors/AppError.js';

/**
 * @template {import('zod').ZodTypeAny} T
 * @param {T} schema
 * @param {unknown} data
 * @returns {import('zod').infer<T>}
 */
export function parseOrThrow(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }

  return result.data;
}
