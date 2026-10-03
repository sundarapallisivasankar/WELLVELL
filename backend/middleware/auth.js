const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// Verifies the JWT on protected routes (future admin dashboard,
// future client portal). Not yet mounted on any public-site route.
const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    res.statusCode = 401;
    throw new Error('Not authorized, no token provided');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password +tokenVersion');
    if (!req.user || !req.user.isActive || decoded.version !== req.user.tokenVersion) {
      res.statusCode = 401;
      throw new Error('Your session is no longer active');
    }
    next();
  } catch (error) {
    res.statusCode = 401;
    throw new Error('Not authorized, token invalid or expired');
  }
});

// Like protect, but never rejects - just populates req.user if a
// valid token is present, leaves it undefined otherwise. Used on the
// public list routes (GET /services, /projects, /testimonials, etc.)
// so factory.js's getAll can show admins the full unfiltered list
// (including inactive/unapproved items they need to manage) while
// still filtering to isActive/isApproved for actual visitors.
const attachUserIfPresent = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer')) return next();

  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
  } catch {
    // Invalid/expired token on a public route just means "not logged
    // in" here, not an error - the request still proceeds as public.
  }
  next();
});

// Restricts a route to specific roles, e.g. authorize('admin')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.statusCode = 403;
    throw new Error('Not authorized to access this resource');
  }
  next();
};

// Permission-aware version used on every admin-managed content route
// (services, projects, team, etc). super-admin always passes. A
// regular admin passes reads always, but only passes writes if a
// super-admin has granted them permissions.canWrite. This is what
// "read-only vs full access per admin" means in practice.
const authorizeAdmin = (action = 'read') => (req, res, next) => {
  const user = req.user;
  const isAdminRole = user && (user.role === 'admin' || user.role === 'super-admin');

  if (!isAdminRole) {
    res.statusCode = 403;
    throw new Error('Not authorized to access this resource');
  }

  if (user.role === 'super-admin') return next();

  if (action === 'write' && !user.permissions?.canWrite) {
    res.statusCode = 403;
    throw new Error('Your admin account has read-only access');
  }

  next();
};

module.exports = { protect, authorize, authorizeAdmin, attachUserIfPresent };
