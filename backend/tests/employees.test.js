const request = require('supertest');
const app = require('../src/app');
const { createAdminFixture, createEmployeeFixture } = require('./helpers');

describe('Employee Management API', () => {
  test('admin can create an employee', async () => {
    const { token } = await createAdminFixture();

    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'Elena Rostova',
        email: 'elena.rostova@test.local',
        password: 'WelcomePassword123!',
        employeeId: 'EMP-2001',
        department: 'Engineering',
        jobRole: 'Backend Engineer',
        joiningDate: '2026-06-01',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.employee.employeeId).toBe('EMP-2001');
    expect(res.body.data.progress.completionPercentage).toBe(0);
  });

  test('admin can list, filter, update, deactivate, and delete employees', async () => {
    const { token } = await createAdminFixture();
    const { employee } = await createEmployeeFixture({
      fullName: 'Marcus Vance',
      department: 'Product',
      employeeId: 'EMP-3001',
    });

    const listRes = await request(app)
      .get('/api/employees?department=Product')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.data[0].fullName).toBe('Marcus Vance');

    const updateRes = await request(app)
      .put(`/api/employees/${employee._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ jobRole: 'Principal Product Manager' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.employee.jobRole).toBe('Principal Product Manager');

    const deactivateRes = await request(app)
      .delete(`/api/employees/${employee._id}?mode=deactivate`)
      .set('Authorization', `Bearer ${token}`);

    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.data.employee.isActive).toBe(false);

    const deleteRes = await request(app)
      .delete(`/api/employees/${employee._id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.status).toBe(200);
  });

  test('returns 400 on invalid employee payload', async () => {
    const { token } = await createAdminFixture();

    const res = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'A',
        email: 'not-an-email',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('enforces role authorization for employee endpoints', async () => {
    const emp1 = await createEmployeeFixture({ employeeId: 'EMP-4001' });
    const emp2 = await createEmployeeFixture({ employeeId: 'EMP-4002' });

    const listRes = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${emp1.token}`);
    expect(listRes.status).toBe(403);

    const createRes = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${emp1.token}`)
      .send({
        fullName: 'Hacker',
        email: 'hacker@test.local',
        employeeId: 'EMP-9999',
        department: 'Engineering',
        jobRole: 'Dev',
        joiningDate: '2026-06-01',
      });
    expect(createRes.status).toBe(403);

    const peerRes = await request(app)
      .get(`/api/employees/${emp2.employee._id}`)
      .set('Authorization', `Bearer ${emp1.token}`);
    expect(peerRes.status).toBe(403);

    const selfRes = await request(app)
      .get(`/api/employees/${emp1.employee._id}`)
      .set('Authorization', `Bearer ${emp1.token}`);
    expect(selfRes.status).toBe(200);
  });
});

