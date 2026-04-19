const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    category: {
      type: String,
      enum: ['Technical', 'Education', 'Health', 'Physical Labor', 'Advice', 'Other'],
      default: 'Other',
    },
    urgency: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Low',
    },
    location: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Open', 'In-Progress', 'Solved', 'Cancelled'],
      default: 'Open',
    },
    helpers: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        offeredAt: { type: Date, default: Date.now },
        message: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Request', RequestSchema);
