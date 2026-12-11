const request = require('supertest');
const app = require('../src/app');
const Employee = require('../src/models/Employee');
const { createAdminFixture, createEmployeeFixture } = require('./helpers');

describe('Onboarding Tasks & Progress API', () => {
  test('admin can create/assign tasks and employee can complete them with accurate progress', async () => {
    const admin = await createAdminFixture();
    const emp = await createEmployeeFixture({ employeeId: 'EMP-5001' });

    const dueDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

    const task1Res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Sign NDA & Offer',
        description: 'Complete HR paperwork',
        employeeId: emp.employee._id.toString(),
        category: 'documentation',
        priority: 'high',
        dueDate,
      });

    expect(task1Res.status).toBe(201);

    const task2Res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Configure MFA',
        employeeId: emp.employee._id.toString(),
        category: 'it_setup',
        priority: 'medium',
        dueDate,
      });

    expect(task2Res.status).toBe(201);

    // Employee marks first task completed -> 50%
    const patch1 = await request(app)
      .patch(`/api/tasks/${task1Res.body.data._id}/status`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ status: 'completed', notes: 'Uploaded signed copy' });

    expect(patch1.status).toBe(200);
    expect(patch1.body.data.progress.completionPercentage).toBe(50);

    // Employee marks second task completed -> 100% and employee onboardingStatus becomes completed
    const patch2 = await request(app)
      .patch(`/api/tasks/${task2Res.body.data._id}/status`)
      .set('Authorization', `Bearer ${emp.token}`)
      .send({ status: 'completed' });

    expect(patch2.status).toBe(200);
    expect(patch2.body.data.progress.completionPercentage).toBe(100);

    const updatedEmp = await Employee.findById(emp.employee._id);
    expect(updatedEmp.onboardingStatus).toBe('completed');
  });

  test('rejects unauthorized task updates by another employee', async () => {
    const admin = await createAdminFixture();
    const emp1 = await createEmployeeFixture({ employeeId: 'EMP-5002' });
    const emp2 = await createEmployeeFixture({ employeeId: 'EMP-5003' });

    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'Complete Payroll Setup',
        employeeId: emp1.employee._id.toString(),
        dueDate: new Date(Date.now() + 86400000).toISOString(),
      });

    const taskId = createRes.body.data._id;

    const unauthorizedPatch = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${emp2.token}`)
      .send({ status: 'completed' });

    expect(unauthorizedPatch.status).toBe(403);
  });

  test('returns 400 for invalid task data', async () => {
    const admin = await createAdminFixture();

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        title: 'X',
        employeeId: 'invalid-id',
        dueDate: 'not-a-date',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

