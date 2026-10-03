const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { USER_ROLES } = require('../config/constants');

// Covers both future admin logins and future client-portal logins,
// so the client portal doesn't need a separate collection later.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: USER_ROLES, default: 'client' },
    company: { type: String, trim: true },
    phone: { type: String, trim: true },
    avatarUrl: { type: String },
    // Blocking an admin (super-admin action) just flips this to false -
    // login already rejects inactive accounts. Meaningless for 'client'.
    isActive: { type: Boolean, default: true },
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', unique: true, sparse: true },
    mustChangePassword: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0, select: false },
    notificationPreferences: {
      emailAnnouncements: { type: Boolean, default: true },
      emailReferralUpdates: { type: Boolean, default: true },
      emailCommissionUpdates: { type: Boolean, default: true },
    },
    // Only meaningful for role: 'admin'. super-admin always has full
    // access regardless of this flag; client ignores it entirely.
    permissions: {
      canWrite: { type: Boolean, default: true },
    },
    // Links a client user back to the projects being built for them.
    linkedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
