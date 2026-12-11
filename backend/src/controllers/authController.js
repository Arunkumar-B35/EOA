const User = require('../models/User');
const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { signToken } = require('../middleware/auth');
const { logActivity } = require('../services/activityService');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  let employee = null;
  if (user.role === 'employee') {
    employee = await Employee.findOne({ userId: user._id, organizationId: user.organizationId });
    if (employee && !employee.isActive) {
      throw new AppError('Your employee profile has been deactivated. Contact HR.', 403);
    }
  }

  const token = signToken(user);

  await logActivity({
    actorUser: user,
    action: 'user_login',
    entityType: 'User',
    entityId: user._id,
    description: `${user.name} signed in`,
  });

  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
  };

  return sendSuccess(res, {
    message: 'Login successful',
    data: { token, user: safeUser, employee },
  });
});

const logout = asyncHandler(async (req, res) => {
  await logActivity({
    actorUser: req.user,
    action: 'user_logout',
    entityType: 'User',
    entityId: req.user._id,
    description: `${req.user.name} signed out`,
  });

  return sendSuccess(res, {
    message: 'Logged out successfully',
    data: null,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const employee =
    req.employee ||
    (await Employee.findOne({ userId: req.user._id, organizationId: req.user.organizationId }).populate(
      'assignedHrManager',
      'name email'
    ));

  return sendSuccess(res, {
    message: 'Profile retrieved',
    data: {
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        organizationId: req.user.organizationId,
        isActive: req.user.isActive,
        lastLoginAt: req.user.lastLoginAt,
        createdAt: req.user.createdAt,
      },
      employee,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, currentPassword, newPassword, phone, location } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  if (name) {
    user.name = name;
  }

  if (newPassword) {
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      throw new AppError('Current password is incorrect.', 400);
    }
    user.passwordHash = newPassword;
  }

  await user.save();

  let employee = await Employee.findOne({ userId: user._id });
  if (employee) {
    if (name) employee.fullName = name;
    if (phone !== undefined) employee.phone = phone;
    if (location !== undefined) employee.location = location;
    await employee.save();
  }

  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
      employee,
    },
  });
});

module.exports = {
  login,
  logout,
  getMe,
  updateProfile,
};

