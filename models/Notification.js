const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    user: { // The user who should receive the notification
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: { // Type of notification
      type: String,
      required: true,
      enum: ['new_request', 'help_offered', 'request_solved', 'request_updated', 'new_helper'],
    },
    relatedRequest: { // Link to the request the notification is about
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
    },
    relatedUser: { // User who triggered the notification (e.g., offered help, solved request)
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    message: { // Custom message for the notification
      type: String,
      required: true,
    },
    read: { // Whether the user has read the notification
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Notification', NotificationSchema);
