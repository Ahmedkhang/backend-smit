const Notification = require('../models/Notification');
const mongoose = require('mongoose');

/**
 * @desc    Get logged-in user's notifications
 * @route   GET /api/notifications
 * @access  Private
 */
const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate('relatedRequest', 'title') // Populate request title for context
      .populate('relatedUser', 'name')      // Populate user name for context
      .sort({ createdAt: -1 });           // Sort by newest first

    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error.message);
    res.status(500).json({ message: 'Server error fetching notifications' });
  }
};

/**
 * @desc    Mark a single notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Ensure the logged-in user owns this notification
    if (notification.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to access this notification' });
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({ message: 'Notification marked as read', notification });
  } catch (error) {
    console.error('Error marking notification as read:', error.message);
    res.status(500).json({ message: 'Server error marking notification as read' });
  }
};

/**
 * @desc    Mark all notifications as read for the logged-in user
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user._id }, // Filter for notifications belonging to the logged-in user
      { $set: { read: true } } // Set 'read' field to true
    );

    res.status(200).json({ message: `Successfully marked ${result.modifiedCount} notifications as read.` });
  } catch (error) {
    console.error('Error marking all notifications as read:', error.message);
    res.status(500).json({ message: 'Server error marking all notifications as read' });
  }
};

module.exports = {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
