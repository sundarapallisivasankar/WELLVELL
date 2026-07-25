const mongoose = require('mongoose');

// Checked on every request by middleware/security.js#checkBlockedIP.
// blockedUntil: null means permanent (manually blocked by an admin);
// a Date means the auto-block expires (e.g. a brute-force cooldown).
const blockedIPSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true, unique: true, index: true },
    reason: { type: String, required: true },
    blockedAt: { type: Date, default: Date.now },
    blockedUntil: { type: Date, default: null },
    // Null = auto-blocked by the system, not a human admin action.
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BlockedIP', blockedIPSchema);
