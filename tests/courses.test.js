const request = require('supertest');
const app = require('../server');
const { getDB, closeDB } = require('../db');

beforeAll(() => {
  process.env.DB_PATH = ':memory:';
});

afterAll(() => {
  closeDB();
});

describe('Courses API', () => {
  let courseId;

  test('POST /api/courses — should create a course', async () => {
    const res = await request(app)
      .post('/api/courses')
      .send({ name: 'Data Structures', code: 'CS201', credits: 4, description: 'Learn DS' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Data Structures');
    expect(res.body.code).toBe('CS201');
    expect(res.body.credits).toBe(4);
    courseId = res.body.id;
  });

  test('POST /api/courses — should reject without name', async () => {
    const res = await request(app)
      .post('/api/courses')
      .send({ code: 'XX100' });
    expect(res.status).toBe(400);
  });

  test('POST /api/courses — should reject without code', async () => {
    const res = await request(app)
      .post('/api/courses')
      .send({ name: 'No Code Course' });
    expect(res.status).toBe(400);
  });

  test('POST /api/courses — should reject duplicate code', async () => {
    const res = await request(app)
      .post('/api/courses')
      .send({ name: 'Another Course', code: 'CS201' });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('already exists');
  });

  test('GET /api/courses — should list courses', async () => {
    const res = await request(app).get('/api/courses');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
  });

  test('GET /api/courses/:id — should return course', async () => {
    const res = await request(app).get(`/api/courses/${courseId}`);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe('CS201');
  });

  test('PUT /api/courses/:id — should update course', async () => {
    const res = await request(app)
      .put(`/api/courses/${courseId}`)
      .send({ name: 'Advanced DS', code: 'CS201', credits: 5 });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Advanced DS');
    expect(res.body.credits).toBe(5);
  });

  test('DELETE /api/courses/:id — should delete course', async () => {
    const created = await request(app)
      .post('/api/courses')
      .send({ name: 'Temp Course', code: 'TEMP100' });
    const res = await request(app).delete(`/api/courses/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toContain('deleted');
  });
});

describe('Dashboard API', () => {
  test('GET /api/dashboard — should return stats', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalStudents');
    expect(res.body).toHaveProperty('totalCourses');
    expect(res.body).toHaveProperty('totalEnrollments');
    expect(res.body).toHaveProperty('avgGPA');
    expect(res.body).toHaveProperty('gradeDistribution');
  });
});
