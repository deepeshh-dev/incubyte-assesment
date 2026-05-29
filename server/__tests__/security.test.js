import request from 'supertest';
import express from 'express';
import { sanitizeMiddleware } from '../src/middleware/sanitize.js';
import { createRateLimiter } from '../src/middleware/rateLimiter.js';

describe('Security Middlewares', () => {
  describe('NoSQL Sanitizer', () => {
    let app;

    beforeAll(() => {
      app = express();
      app.use(express.json());
      app.use(sanitizeMiddleware);
      app.post('/test-sanitize', (req, res) => {
        res.json({ body: req.body });
      });
    });

    it('recursively strips keys starting with $ or containing .', async () => {
      const payload = {
        name: 'John',
        nested: {
          $gt: 100,
          validKey: 'yes',
          'invalid.key': 'no',
        },
        $injection: 'should-be-removed',
      };

      const response = await request(app)
        .post('/test-sanitize')
        .send(payload);

      expect(response.status).toBe(200);
      expect(response.body.body).toEqual({
        name: 'John',
        nested: {
          validKey: 'yes',
        },
      });
    });
  });

  describe('Rate Limiter', () => {
    let app;

    beforeAll(() => {
      // Force Node env to production for this test block so the limiter triggers
      process.env.NODE_ENV = 'production';
      app = express();
      app.use(createRateLimiter({ windowMs: 60000, max: 2 }));
      app.get('/test-rate-limit', (req, res) => {
        res.json({ ok: true });
      });
    });

    afterAll(() => {
      process.env.NODE_ENV = 'test';
    });

    it('allows requests up to the max limit, then returns 429', async () => {
      const res1 = await request(app).get('/test-rate-limit');
      expect(res1.status).toBe(200);

      const res2 = await request(app).get('/test-rate-limit');
      expect(res2.status).toBe(200);

      const res3 = await request(app).get('/test-rate-limit');
      expect(res3.status).toBe(429);
      expect(res3.body).toMatchObject({
        status: 'error',
        message: expect.any(String),
      });
    });
  });
});
