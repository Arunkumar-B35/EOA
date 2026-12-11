const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { syncDeadlineNotificationsForUser } = require('../services/notificationService');

const listNotifications = asyncHandler(async (req, res) => {
  await syncDeadlineNotificationsForUser(req.user);

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipientUserId: req.user._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ recipientUserId: req.user._id, isRead: false }),
  ]);

  return sendSuccess(res, {
    message: 'Notifications retrieved',
    data: {
      notifications,
      unreadCount,
    },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipientUserId: req.user._id,
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
  }

  return sendSuccess(res, {
    message: 'Notification marked as read',
    data: notification,
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipientUserId: req.user._id, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );

  return sendSuccess(res, {
    message: 'All notifications marked as read',
    data: null,
  });
});

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
};

