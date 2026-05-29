import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import healthRouter from './routes/health.js';
import employeesRouter from './routes/employees.js';
import insightsRouter from './routes/insights.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { sanitizeMiddleware } from './middleware/sanitize.js';

/**
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(rateLimiter);
  app.use(sanitizeMiddleware);
  app.use('/api', healthRouter);
  app.use('/api/employees', employeesRouter);
  app.use('/api/insights', insightsRouter);

  // Serve compiled React client assets in production
  if (process.env.NODE_ENV === 'production') {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const distPath = path.join(__dirname, '../../client/dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
