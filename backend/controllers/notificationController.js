const asyncHandler = require('express-async-handler');
const Notification = require('../models/Notification');
const { success } = require('../utils/apiResponse');

// GET /api/notifications — admin-only. recipient: null docs are
// broadcasts to every admin (new-quote, new-contact, security-alert);
// this list is what the admin portal's notification bell reads.
exports.getNotifications = asyncHandler(async (req, res) => {
  const filter = { recipient: null };
  if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';

  const notifications = await Notification.find(filter).sort('-createdAt').limit(100);
  const unreadCount = await Notification.countDocuments({ recipient: null, isRead: false });

  success(res, 200, notifications, { count: notifications.length, unreadCount });
});

// PUT /api/notifications/:id/read
exports.markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(
    req.params.id,
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    res.statusCode = 404;
    throw new Error('Notification not found');
  }
  success(res, 200, notification);
});

// PUT /api/notifications/read-all
exports.markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: null, isRead: false }, { isRead: true });
  success(res, 200, { updated: true });
});

// DELETE /api/notifications/:id
exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findByIdAndDelete(req.params.id);
  if (!notification) {
    res.statusCode = 404;
    throw new Error('Notification not found');
  }
  success(res, 200, { id: req.params.id, deleted: true });
});

// DELETE /api/notifications — clears every broadcast notification, not
// just the ones currently loaded in the admin's list.
exports.deleteAllNotifications = asyncHandler(async (req, res) => {
  const result = await Notification.deleteMany({ recipient: null });
  success(res, 200, { deletedCount: result.deletedCount });
});
