const crypto = require('crypto');

const COOKIE_NAME = 'wv_visitor_id';
const COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365; // 1 year

/**
 * Ensures every visitor has a stable anonymous id, set once as an
 * httpOnly cookie (client JS can't read/tamper with it). Cheap - runs
 * on every request. The actual Visitor/PageView database writes only
 * happen in the analytics controller (POST /api/analytics/track), not
 * here, so this middleware never adds a DB round-trip by itself.
 */
const assignVisitorId = (req, res, next) => {
  let visitorId = req.cookies?.[COOKIE_NAME];
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie(COOKIE_NAME, visitorId, {
      httpOnly: true,
      // Cross-origin in prod (frontend and API on different domains) -
      // browsers won't send a Lax cookie back on cross-site XHR/fetch,
      // so it has to be None there. None requires Secure, which
      // requires HTTPS - fine in prod, but breaks local http dev, so
      // dev stays on Lax (which works fine same-site over http).
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd,
      maxAge: COOKIE_MAX_AGE_MS,
    });
  }
  req.visitorId = visitorId;
  next();
};

module.exports = { assignVisitorId, COOKIE_NAME };
