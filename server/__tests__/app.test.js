import request from 'supertest';
import { createApp } from '../src/app.js';

describe('createApp', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  describe('GET /api/health', () => {
    it('responds with 200 and service status payload', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({
        status: 'ok',
        service: 'enterprise-salary-management',
        database: 'disconnected',
      });
    });
  });
});
