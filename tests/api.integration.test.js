const request = require('supertest');
const { buildApp } = require('../src/app/bootstrap');

let app;

beforeAll(async () => {
  const built = await buildApp();
  app = built.app;
}, 30000);

describe('API integration', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.architecture).toBeDefined();
  });

  test('POST /api/auth/login rejects invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/posts returns list', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('GET /api/friends requires auth', async () => {
    const res = await request(app).get('/api/friends');
    expect(res.status).toBe(401);
  });

  test('GET /api/groups requires auth', async () => {
    const res = await request(app).get('/api/groups');
    expect(res.status).toBe(401);
  });
});
