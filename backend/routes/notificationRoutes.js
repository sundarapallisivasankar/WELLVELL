const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  deleteAllNotifications,
} = require('../controllers/notificationController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.use(protect, authorizeAdmin('read'));

router.get('/', getNotifications);
router.put('/read-all', markAllNotificationsRead);
router.put('/:id/read', markNotificationRead);
router.delete('/clear-all', authorizeAdmin('write'), deleteAllNotifications);
router.delete('/:id', authorizeAdmin('write'), deleteNotification);

module.exports = router;
