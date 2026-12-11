const Notification = require('../models/Notification');
const OnboardingTask = require('../models/OnboardingTask');
const Employee = require('../models/Employee');

async function createNotification({
  recipientUserId,
  type = 'system',
  title,
  message,
  relatedTaskId = null,
  relatedEmployeeId = null,
  dedupeKey = undefined,
  organizationId = 'default-org',
}) {
  if (!recipientUserId) return null;

  if (dedupeKey) {
    const existing = await Notification.findOne({ dedupeKey });
    if (existing) return existing;
  }

  return Notification.create({
    recipientUserId,
    type,
    title,
    message,
    relatedTaskId,
    relatedEmployeeId,
    dedupeKey,
    organizationId,
  });
}

async function syncDeadlineNotificationsForUser(user) {
  if (!user || user.role !== 'employee') return;

  const employee = await Employee.findOne({ userId: user._id, organizationId: user.organizationId });
  if (!employee) return;

  const now = new Date();
  const upcomingThreshold = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const openTasks = await OnboardingTask.find({
    employeeId: employee._id,
    status: { $ne: 'completed' },
    dueDate: { $lte: upcomingThreshold },
  }).select('_id title dueDate status');

  for (const task of openTasks) {
    const isOverdue = new Date(task.dueDate) < now;
    if (isOverdue) {
      await createNotification({
        recipientUserId: user._id,
        type: 'task_overdue',
        title: 'Task Overdue',
        message: `Task "${task.title}" passed its due date (${new Date(task.dueDate).toLocaleDateString()}).`,
        relatedTaskId: task._id,
        relatedEmployeeId: employee._id,
        dedupeKey: `overdue:${user._id}:${task._id}`,
        organizationId: user.organizationId,
      });
    } else {
      await createNotification({
        recipientUserId: user._id,
        type: 'deadline_upcoming',
        title: 'Upcoming Task Deadline',
        message: `Task "${task.title}" is due soon (${new Date(task.dueDate).toLocaleDateString()}).`,
        relatedTaskId: task._id,
        relatedEmployeeId: employee._id,
        dedupeKey: `upcoming:${user._id}:${task._id}`,
        organizationId: user.organizationId,
      });
    }
  }
}

module.exports = {
  createNotification,
  syncDeadlineNotificationsForUser,
};

