const mongoose = require('mongoose');

// Powers the future client-portal notification bell and, longer term,
// admin alerts. Kept generic so any part of the app can create one.
const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String },
    type: {
      type: String,
      enum: ['project-update', 'invoice', 'message', 'system'],
      default: 'system',
    },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
