import express from 'express';
import healthRouter from './routes/health.js';

/**
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api', healthRouter);
  return app;
}
