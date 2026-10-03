const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const BlockedIP = require('../models/BlockedIP');
const SecurityEvent = require('../models/SecurityEvent');
const { success, created } = require('../utils/apiResponse');

const signToken = (id, version = 0) =>
  jwt.sign({ id, version }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Brute-force tracking for /login. In-memory is fine for a single
// Render instance; move to Redis if this ever runs multi-instance.
const FAILED_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const FAILED_LOGIN_LIMIT = 5;
const BRUTEFORCE_BLOCK_DURATION_MS = 30 * 60 * 1000;
const failedLoginsByIp = new Map(); // ip -> [timestamps]

const recordFailedLogin = async (ip) => {
  const now = Date.now();
  const attempts = (failedLoginsByIp.get(ip) || []).filter((t) => now - t < FAILED_LOGIN_WINDOW_MS);
  attempts.push(now);
  failedLoginsByIp.set(ip, attempts);

  if (attempts.length >= FAILED_LOGIN_LIMIT) {
    await SecurityEvent.create({
      type: 'bruteforce-login',
      ip,
      severity: 'high',
      payloadSnippet: `${attempts.length} failed login attempts in ${FAILED_LOGIN_WINDOW_MS / 60000} min`,
    });
    await BlockedIP.findOneAndUpdate(
      { ip },
      {
        ip,
        reason: `Brute-force login attempts (${attempts.length} in ${FAILED_LOGIN_WINDOW_MS / 60000} min)`,
        blockedAt: new Date(),
        blockedUntil: new Date(now + BRUTEFORCE_BLOCK_DURATION_MS),
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
    failedLoginsByIp.delete(ip);
  }
};

const clearFailedLogins = (ip) => failedLoginsByIp.delete(ip);

// POST /api/auth/register — used by the future client portal signup
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, company, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.statusCode = 400;
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password, company, phone });
  const token = signToken(user._id, user.tokenVersion || 0);

  created(res, {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/login — used by the client portal and admin dashboard
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;

  const user = await User.findOne({ email }).select('+password +tokenVersion');
  if (!user || !(await user.comparePassword(password))) {
    await recordFailedLogin(ip);
    res.statusCode = 401;
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.statusCode = 403;
    throw new Error('This account has been deactivated. Contact a super-admin.');
  }

  clearFailedLogins(ip);
  const token = signToken(user._id, user.tokenVersion || 0);

  success(res, 200, {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      mustChangePassword: user.mustChangePassword,
    },
  });
});

// GET /api/auth/me — returns the logged-in user (protected)
exports.getMe = asyncHandler(async (req, res) => {
  const safe = req.user.toObject(); delete safe.tokenVersion;
  success(res, 200, safe);
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password +tokenVersion');
  if (!user || !(await user.comparePassword(req.body.currentPassword))) { res.status(400); throw new Error('Current password is incorrect'); }
  user.password = req.body.newPassword; user.mustChangePassword = false; user.tokenVersion += 1; await user.save();
  success(res, 200, { token: signToken(user._id, user.tokenVersion), message: 'Password changed successfully' });
});
