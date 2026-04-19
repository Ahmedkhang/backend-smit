const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware'); // Using the existing auth middleware

// Apply protect middleware to all routes in this router
router.use(protect);

/**
 * @route   GET /api/notifications
 * @desc    Get logged-in user's notifications
 * @access  Private
 */
router.get('/', getUserNotifications);

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a single notification as read
 * @access  Private
 */
router.put('/:id/read', markNotificationAsRead);

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
router.put('/read-all', markAllNotificationsAsRead);

module.exports = router;
