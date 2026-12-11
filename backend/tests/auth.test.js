const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const { createAdminFixture, createEmployeeFixture } = require('./helpers');

describe('Authentication API', () => {
  test('should login successfully with valid admin credentials', async () => {
    const email = 'hr.lead@test.local';
    await User.create({
      name: 'HR Lead',
      email,
      passwordHash: 'StrongPass123!',
      role: 'admin',
    });

    const res = await request(app).post('/api/auth/login').send({
      email,
      password: 'StrongPass123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('should reject login with invalid password', async () => {
    const { user } = await createEmployeeFixture({ password: 'CorrectPassword1!' });

    const res = await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('should return 400 when login fields are missing', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'onlyemail@test.local',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('should reject unauthorized access to protected routes', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);

    const empRes = await request(app).get('/api/employees');
    expect(empRes.status).toBe(401);
  });

  test('should return current user profile via GET /api/auth/me', async () => {
    const { token, user } = await createAdminFixture();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(user.email);
  });
});

