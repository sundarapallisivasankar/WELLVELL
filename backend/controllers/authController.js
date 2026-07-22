const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { success, created } = require('../utils/apiResponse');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register — used by the future client portal signup
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, company, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.statusCode = 400;
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password, company, phone });
  const token = signToken(user._id);

  created(res, {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/login — used by the future client portal / admin dashboard
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.statusCode = 401;
    throw new Error('Invalid email or password');
  }

  const token = signToken(user._id);

  success(res, 200, {
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

// GET /api/auth/me — returns the logged-in user (protected)
exports.getMe = asyncHandler(async (req, res) => {
  success(res, 200, req.user);
});
