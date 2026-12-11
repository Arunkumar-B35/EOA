const User = require('../src/models/User');
const Employee = require('../src/models/Employee');
const { signToken } = require('../src/middleware/auth');

async function createAdminFixture(overrides = {}) {
  const user = await User.create({
    name: 'HR Admin',
    email: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.local`,
    passwordHash: 'AdminPass123!',
    role: 'admin',
    organizationId: 'default-org',
    ...overrides,
  });
  const token = signToken(user);
  return { user, token };
}

async function createEmployeeFixture(overrides = {}) {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const email = overrides.email || `emp-${unique}@test.local`;
  const user = await User.create({
    name: overrides.fullName || 'Test Employee',
    email,
    passwordHash: overrides.password || 'EmployeePass123!',
    role: 'employee',
    organizationId: overrides.organizationId || 'default-org',
  });

  const employee = await Employee.create({
    userId: user._id,
    employeeId: overrides.employeeId || `EMP-${unique.slice(-6).toUpperCase()}`,
    fullName: overrides.fullName || 'Test Employee',
    email,
    department: overrides.department || 'Engineering',
    jobRole: overrides.jobRole || 'Software Engineer',
    joiningDate: overrides.joiningDate || new Date(),
    organizationId: overrides.organizationId || 'default-org',
  });

  const token = signToken(user);
  return { user, employee, token };
}

module.exports = {
  createAdminFixture,
  createEmployeeFixture,
};

