const request = require('supertest');
const app = require('../server');
const { getDB, closeDB } = require('../db');

// Use in-memory database for tests
beforeAll(() => {
  process.env.DB_PATH = ':memory:';
});

afterAll(() => {
  closeDB();
});

describe('Students API', () => {
  let studentId;

  test('POST /api/students — should create a student', async () => {
    const res = await request(app)
      .post('/api/students')
      .send({ name: 'John Doe', email: 'john@example.com', phone: '1234567890', dob: '2000-01-15' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('John Doe');
    expect(res.body.email).toBe('john@example.com');
    expect(res.body.id).toBeDefined();
    studentId = res.body.id;
  });

  test('POST /api/students — should reject without name', async () => {
    const res = await request(app)
      .post('/api/students')
      .send({ email: 'noname@test.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('name');
  });

  test('POST /api/students — should reject duplicate email', async () => {
    const res = await request(app)
      .post('/api/students')
      .send({ name: 'Jane Doe', email: 'john@example.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('already exists');
  });

  test('GET /api/students — should return list of students', async () => {
    const res = await request(app).get('/api/students');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  test('GET /api/students?search=John — should search by name', async () => {
    const res = await request(app).get('/api/students?search=John');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe('John Doe');
  });

  test('GET /api/students/:id — should return student by ID', async () => {
    const res = await request(app).get(`/api/students/${studentId}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('John Doe');
  });

  test('GET /api/students/:id — should 404 for missing ID', async () => {
    const res = await request(app).get('/api/students/9999');
    expect(res.status).toBe(404);
  });

  test('PUT /api/students/:id — should update student', async () => {
    const res = await request(app)
      .put(`/api/students/${studentId}`)
      .send({ name: 'John Updated', email: 'john.updated@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('John Updated');
  });

  test('DELETE /api/students/:id — should delete student', async () => {
    // Create a temporary student to delete
    const created = await request(app)
      .post('/api/students')
      .send({ name: 'Temp Student', email: 'temp@test.com' });
    const res = await request(app).delete(`/api/students/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('deleted');
  });

  test('DELETE /api/students/:id — should 404 for missing ID', async () => {
    const res = await request(app).delete('/api/students/9999');
    expect(res.status).toBe(404);
  });
});
