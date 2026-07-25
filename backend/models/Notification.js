const mongoose = require('mongoose');

// Powers the client-portal notification bell and the admin portal's
// "new lead" alerts. recipient is nullable - null means broadcast to
// every admin (used for new-quote/new-contact/security-alert), a set
// ObjectId means it's for one specific user (e.g. client-portal updates).
const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    title: { type: String, required: true },
    message: { type: String },
    type: {
      type: String,
      enum: ['project-update', 'invoice', 'message', 'system', 'new-quote', 'new-contact', 'security-alert'],
      default: 'system',
    },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
