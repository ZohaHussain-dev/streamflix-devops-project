// API tests: run against a real PostgreSQL database (DB_* environment variables).
const request = require('supertest');
const { app, pool, initDb } = require('../app');

const user = { username: `apitest_${Date.now()}`, password: 'secret123' };
let token;

beforeAll(async () => {
  await initDb();
});

afterAll(async () => {
  await pool.query('DELETE FROM users WHERE username = $1', [user.username]);
  await pool.end();
});

test('health endpoint answers', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('ok');
});

test('readiness checks the database', async () => {
  const res = await request(app).get('/api/ready');
  expect(res.status).toBe(200);
});

test('register a new user', async () => {
  const res = await request(app).post('/api/register').send(user);
  expect(res.status).toBe(201);
});

test('duplicate registration is rejected', async () => {
  const res = await request(app).post('/api/register').send(user);
  expect(res.status).toBe(409);
});

test('login with wrong password fails', async () => {
  const res = await request(app).post('/api/login').send({ ...user, password: 'wrong' });
  expect(res.status).toBe(401);
});

test('login returns a token', async () => {
  const res = await request(app).post('/api/login').send(user);
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
  token = res.body.token;
});

test('movies need a token', async () => {
  const res = await request(app).get('/api/movies');
  expect(res.status).toBe(401);
});

test('browse movies', async () => {
  const res = await request(app).get('/api/movies').set('Authorization', `Bearer ${token}`);
  expect(res.status).toBe(200);
  expect(res.body.length).toBeGreaterThanOrEqual(10);
});

test('add to My List, then view it, then remove it', async () => {
  const movies = await request(app).get('/api/movies').set('Authorization', `Bearer ${token}`);
  const id = movies.body[0].id;

  const add = await request(app).post(`/api/mylist/${id}`).set('Authorization', `Bearer ${token}`);
  expect(add.status).toBe(201);

  const list = await request(app).get('/api/mylist').set('Authorization', `Bearer ${token}`);
  expect(list.body.map((m) => m.id)).toContain(id);

  const del = await request(app).delete(`/api/mylist/${id}`).set('Authorization', `Bearer ${token}`);
  expect(del.status).toBe(200);
});

test('metrics endpoint exposes request counters', async () => {
  const res = await request(app).get('/metrics');
  expect(res.status).toBe(200);
  expect(res.text).toContain('http_requests_total');
});
