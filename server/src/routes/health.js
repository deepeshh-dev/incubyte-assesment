import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

function resolveDatabaseStatus() {
  const state = mongoose.connection.readyState;
  if (state === 1) return 'connected';
  if (state === 2) return 'connecting';
  return 'disconnected';
}

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'enterprise-salary-management',
    database: resolveDatabaseStatus(),
  });
});

export default router;
