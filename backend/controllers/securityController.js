const asyncHandler = require('express-async-handler');
const SecurityEvent = require('../models/SecurityEvent');
const BlockedIP = require('../models/BlockedIP');
const { success, created } = require('../utils/apiResponse');

// GET /api/security/events — admin-only, paginated, optional ?type=
exports.getSecurityEvents = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const filter = {};
  if (req.query.type) filter.type = req.query.type;

  const [events, total] = await Promise.all([
    SecurityEvent.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    SecurityEvent.countDocuments(filter),
  ]);

  success(res, 200, events, { count: events.length, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/security/blocked-ips — admin-only
exports.getBlockedIPs = asyncHandler(async (req, res) => {
  const blockedIPs = await BlockedIP.find().sort('-createdAt');
  success(res, 200, blockedIPs, { count: blockedIPs.length });
});

// POST /api/security/blocked-ips — admin-only (write), manually block an IP
exports.blockIP = asyncHandler(async (req, res) => {
  const { ip, reason } = req.body;
  if (!ip) {
    res.statusCode = 400;
    throw new Error('IP address is required');
  }

  const blocked = await BlockedIP.findOneAndUpdate(
    { ip },
    { ip, reason: reason || 'Manually blocked by admin', blockedAt: new Date(), blockedUntil: null, createdBy: req.user._id },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  created(res, blocked);
});

// DELETE /api/security/blocked-ips/:id — admin-only (write), unblock
exports.unblockIP = asyncHandler(async (req, res) => {
  const blocked = await BlockedIP.findByIdAndDelete(req.params.id);
  if (!blocked) {
    res.statusCode = 404;
    throw new Error('Blocked IP record not found');
  }
  success(res, 200, { id: req.params.id, unblocked: true });
});
