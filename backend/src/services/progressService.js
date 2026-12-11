const OnboardingTask = require('../models/OnboardingTask');
const Employee = require('../models/Employee');

function calculateCompletionStats(tasks, now = new Date()) {
  const totalTasks = tasks.length;
  let completedTasks = 0;
  let pendingTasks = 0;
  let inProgressTasks = 0;
  let overdueTasks = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completedTasks += 1;
    } else {
      if (task.status === 'in_progress') {
        inProgressTasks += 1;
      } else {
        pendingTasks += 1;
      }
      if (task.dueDate && new Date(task.dueDate) < now) {
        overdueTasks += 1;
      }
    }
  }

  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    completionPercentage,
  };
}

async function syncEmployeeOnboardingStatus(employeeId) {
  const employee = await Employee.findById(employeeId);
  if (!employee) return null;

  const tasks = await OnboardingTask.find({ employeeId }).select('status dueDate');
  const stats = calculateCompletionStats(tasks);

  let nextStatus = 'not_started';
  let completedAt = null;

  if (stats.totalTasks > 0 && stats.completedTasks === stats.totalTasks) {
    nextStatus = 'completed';
    completedAt = employee.completedAt || new Date();
  } else if (stats.completedTasks > 0 || stats.inProgressTasks > 0) {
    nextStatus = 'in_progress';
  }

  if (employee.onboardingStatus !== nextStatus || (nextStatus === 'completed' && !employee.completedAt)) {
    employee.onboardingStatus = nextStatus;
    employee.completedAt = completedAt;
    await employee.save();
  }

  return { employee, stats };
}

module.exports = {
  calculateCompletionStats,
  syncEmployeeOnboardingStatus,
};

