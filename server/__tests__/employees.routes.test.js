import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/db/connect.js';
import { Employee } from '../src/models/Employee.js';

const seed = [
  {
    fullName: 'Alice Anderson',
    jobTitle: 'Engineer',
    country: 'US',
    salary: 120_000,
    department: 'Engineering',
  },
  {
    fullName: 'Bob Baker',
    jobTitle: 'Designer',
    country: 'UK',
    salary: 80_000,
    department: 'Design',
  },
  {
    fullName: 'Charlie Chen',
    jobTitle: 'Engineer',
    country: 'US',
    salary: 95_000,
    department: 'Engineering',
  },
];

describe('GET /api/employees', () => {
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

  it('returns paginated roster', async () => {
    const res = await request(app).get('/api/employees').query({ page: 1, limit: 2 });

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.total).toBe(3);
    expect(res.body.totalPages).toBe(2);
  });

  it('filters with case-insensitive search', async () => {
    const res = await request(app).get('/api/employees').query({ search: 'engin' });

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
  });

  it('filters by country and department', async () => {
    const res = await request(app).get('/api/employees').query({
      country: 'US',
      department: 'Engineering',
    });

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.items.every((e) => e.country === 'US')).toBe(true);
  });

  it('returns 400 for invalid query', async () => {
    const res = await request(app).get('/api/employees').query({ page: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });
});

describe('employee CRUD routes', () => {
  let mongoServer;
  let app;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
    app = createApp();
  }, 60_000);

  afterAll(async () => {
    await Employee.deleteMany({});
    await disconnectDatabase();
    await mongoServer?.stop();
  });

  it('creates, reads, updates, and deletes', async () => {
    const created = await request(app).post('/api/employees').send({
      fullName: 'Dana Diaz',
      jobTitle: 'Analyst',
      country: 'CA',
      salary: 70_000,
      department: 'Finance',
    });

    expect(created.status).toBe(201);
    const id = created.body._id;

    const fetched = await request(app).get(`/api/employees/${id}`);
    expect(fetched.status).toBe(200);

    const updated = await request(app)
      .patch(`/api/employees/${id}`)
      .send({ salary: 75_000 });
    expect(updated.status).toBe(200);
    expect(updated.body.salary).toBe(75_000);

    const removed = await request(app).delete(`/api/employees/${id}`);
    expect(removed.status).toBe(204);

    const missing = await request(app).get(`/api/employees/${id}`);
    expect(missing.status).toBe(404);
  });
});
