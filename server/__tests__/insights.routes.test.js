import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import { Employee } from '../src/models/Employee.js';

const seed = [
  { fullName: 'A', jobTitle: 'Engineer', country: 'US', salary: 50_000, department: 'Eng' },
  { fullName: 'B', jobTitle: 'Engineer', country: 'US', salary: 100_000, department: 'Eng' },
  { fullName: 'C', jobTitle: 'Designer', country: 'UK', salary: 80_000, department: 'Design' },
];

describe('insights API', () => {
  let mongoServer;
  let app;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    await Employee.insertMany(seed);
    app = createApp();
  }, 60_000);

  afterAll(async () => {
    await Employee.deleteMany({});
    await disconnectDatabase();
    await mongoServer?.stop();
  });

  it('GET /api/insights/countries returns telemetry payload', async () => {
    const res = await request(app).get('/api/insights/countries');

    expect(res.status).toBe(200);
    expect(res.body.telemetry.type).toBe('country_salary_metrics');
    expect(res.body.telemetry.generatedAt).toBeDefined();
    expect(res.body.data.find((r) => r.country === 'US').avgSalary).toBe(75_000);
  });

  it('GET /api/insights/countries/:country/job-titles', async () => {
    const res = await request(app).get('/api/insights/countries/US/job-titles');

    expect(res.status).toBe(200);
    expect(res.body.telemetry.type).toBe('job_title_averages');
    expect(res.body.data).toEqual(
      expect.arrayContaining([{ jobTitle: 'Engineer', avgSalary: 75_000, count: 2 }]),
    );
  });

  it('GET /api/insights/countries/:country/histogram with fixed boundaries', async () => {
    const res = await request(app)
      .get('/api/insights/countries/US/histogram')
      .query({ boundaries: '0,60000,120000' });

    expect(res.status).toBe(200);
    expect(res.body.telemetry.type).toBe('salary_histogram');
    expect(res.body.telemetry.mode).toBe('fixed');
    expect(res.body.data.reduce((n, b) => n + b.count, 0)).toBe(2);
  });

  it('GET /api/insights/countries/:country/histogram auto mode', async () => {
    const res = await request(app)
      .get('/api/insights/countries/US/histogram')
      .query({ bucketCount: 3 });

    expect(res.status).toBe(200);
    expect(res.body.telemetry.mode).toBe('auto');
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('returns 400 for invalid histogram query', async () => {
    const res = await request(app)
      .get('/api/insights/countries/US/histogram')
      .query({ boundaries: '120000,60000' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });
});
