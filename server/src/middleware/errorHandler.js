import { AppError, ValidationError } from '../errors/AppError.js';

/** @param {import('express').ErrorRequestHandler} */
export function errorHandler(error, _req, res, _next) {
  if (error instanceof ValidationError) {
    return res.status(error.statusCode).json({
      error: error.code,
      message: error.message,
      issues: error.issues,
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: error.code,
      message: error.message,
    });
  }

  console.error('[api] unhandled error:', error);
  return res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'Internal server error',
  });
}
