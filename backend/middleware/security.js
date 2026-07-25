const asyncHandler = require('express-async-handler');
const BlockedIP = require('../models/BlockedIP');
const SecurityEvent = require('../models/SecurityEvent');

// Very deliberately not trying to be a full WAF - these are the
// patterns that catch the overwhelming majority of automated
// injection/scan traffic without false-positiving on normal form
// submissions (project descriptions, messages, etc).
const SQLI_RE = /(\bunion\b[\s\S]{1,40}\bselect\b)|('|")\s*or\s*('|")?\s*1\s*('|")?\s*=\s*('|")?\s*1|;\s*--|\bdrop\s+table\b|\bexec(\s|\()+(xp|sp)_/i;
const NOSQLI_RE = /"?\$where"?\s*:|"?\$gt"?\s*:|"?\$ne"?\s*:|"?\$regex"?\s*:|\bthis\.[a-zA-Z]+\s*==/i;
const XSS_RE = /<script[\s>]|javascript:\s*[a-z]|onerror\s*=|onload\s*=/i;

const INJECTION_STRIKE_WINDOW_MS = 10 * 60 * 1000;
const INJECTION_STRIKE_LIMIT = 3;
const INJECTION_BLOCK_DURATION_MS = 60 * 60 * 1000;

// Runs first in the middleware chain (see server.js) - cheap indexed
// lookup, rejects before the request does any real work.
const checkBlockedIP = asyncHandler(async (req, res, next) => {
  const ip = req.ip;
  const blocked = await BlockedIP.findOne({
    ip,
    $or: [{ blockedUntil: null }, { blockedUntil: { $gt: new Date() } }],
  });

  if (!blocked) return next();

  await SecurityEvent.create({
    type: 'blocked-ip-request',
    ip,
    userAgent: req.headers['user-agent'],
    path: req.originalUrl,
    method: req.method,
    severity: 'medium',
  });

  res.statusCode = 403;
  throw new Error('Access blocked. Contact support if you believe this is a mistake.');
});

// Runs after body parsing but before express-mongo-sanitize, so we log
// the raw attempt before sanitize silently strips it.
const detectSuspiciousInput = asyncHandler(async (req, res, next) => {
  const haystack = JSON.stringify({ body: req.body, query: req.query, params: req.params });

  let type = null;
  if (SQLI_RE.test(haystack)) type = 'sql-injection-attempt';
  else if (NOSQLI_RE.test(haystack)) type = 'nosql-injection-attempt';
  else if (XSS_RE.test(haystack)) type = 'xss-attempt';

  if (!type) return next();

  const ip = req.ip;
  await SecurityEvent.create({
    type,
    ip,
    userAgent: req.headers['user-agent'],
    path: req.originalUrl,
    method: req.method,
    payloadSnippet: haystack.slice(0, 500),
    severity: 'high',
  });

  const since = new Date(Date.now() - INJECTION_STRIKE_WINDOW_MS);
  const strikes = await SecurityEvent.countDocuments({
    ip,
    type: { $in: ['sql-injection-attempt', 'nosql-injection-attempt', 'xss-attempt'] },
    createdAt: { $gte: since },
  });

  if (strikes >= INJECTION_STRIKE_LIMIT) {
    await BlockedIP.findOneAndUpdate(
      { ip },
      {
        ip,
        reason: `Repeated ${type} attempts (${strikes} in ${INJECTION_STRIKE_WINDOW_MS / 60000} min)`,
        blockedAt: new Date(),
        blockedUntil: new Date(Date.now() + INJECTION_BLOCK_DURATION_MS),
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }

  res.statusCode = 400;
  throw new Error('Request blocked: suspicious input detected');
});

module.exports = { checkBlockedIP, detectSuspiciousInput };
