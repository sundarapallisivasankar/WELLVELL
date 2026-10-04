const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const IntegrationClient = require('../models/IntegrationClient');
const IntegrationAudit = require('../models/IntegrationAudit');

const authenticateIntegration = asyncHandler(async (req, res, next) => {
  const match = /^Bearer (igris_live_[A-Za-z0-9_-]{40,80})$/.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ success: false, message: 'Integration credentials required' });

  const keyHash = crypto.createHash('sha256').update(match[1]).digest('hex');
  const client = await IntegrationClient.findOne({ keyHash, isActive: true, expiresAt: { $gt: new Date() } });
  if (!client) return res.status(401).json({ success: false, message: 'Integration credential is invalid or expired' });

  req.integrationClient = client;
  const startedAt = Date.now();
  res.once('finish', () => {
    const route = `${req.baseUrl}${req.route?.path || ''}`.slice(0, 200) || '/';
    void Promise.all([
      IntegrationClient.updateOne({ _id: client._id }, { $set: { lastUsedAt: new Date(), lastUsedIp: req.ip } }),
      IntegrationAudit.create({ integrationClient: client._id, method: req.method, route, status: res.statusCode, durationMs: Date.now() - startedAt, ip: req.ip }),
    ]).catch((error) => console.error('[integration-audit] write failed:', error.message));
  });
  next();
});

const requireIntegrationScope = (...scopes) => (req, res, next) => {
  if (!req.integrationClient || !scopes.every((scope) => req.integrationClient.scopes.includes(scope))) {
    return res.status(403).json({ success: false, message: 'Integration credential lacks the required scope' });
  }
  next();
};

module.exports = { authenticateIntegration, requireIntegrationScope };
