import express from 'express';
import healthRouter from './routes/health.js';
import employeesRouter from './routes/employees.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api', healthRouter);
  app.use('/api/employees', employeesRouter);
  app.use(errorHandler);
  return app;
}
