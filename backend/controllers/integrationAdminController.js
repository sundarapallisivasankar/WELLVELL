const crypto = require('crypto');
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const IntegrationClient = require('../models/IntegrationClient');

exports.listIntegrationClients = asyncHandler(async (_req, res) => {
  const clients = await IntegrationClient.find().select('-keyHash -lastUsedIp').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: clients });
});

exports.createIntegrationClient = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const scopes = [...new Set(Array.isArray(req.body.scopes) ? req.body.scopes : [])];
  const expiresInDays = Number(req.body.expiresInDays ?? 90);
  if (!name || name.length > 100) return res.status(400).json({ success: false, message: 'Name is required (max 100 characters)' });
  if (!scopes.length || scopes.some((scope) => !IntegrationClient.SCOPES.includes(scope))) {
    return res.status(400).json({ success: false, message: 'Choose one or more supported read scopes' });
  }
  if (!Number.isInteger(expiresInDays) || expiresInDays < 1 || expiresInDays > 365) {
    return res.status(400).json({ success: false, message: 'expiresInDays must be between 1 and 365' });
  }

  const key = `igris_live_${crypto.randomBytes(32).toString('base64url')}`;
  const keyHash = crypto.createHash('sha256').update(key).digest('hex');
  const client = await IntegrationClient.create({
    name, keyPrefix: key.slice(0, 19), keyHash, scopes,
    expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
    createdBy: req.user._id,
  });
  const metadata = client.toObject();
  delete metadata.keyHash;
  delete metadata.lastUsedIp;
  res.status(201).json({ success: true, data: { ...metadata, key } });
});

exports.revokeIntegrationClient = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid integration id' });
  const client = await IntegrationClient.findByIdAndUpdate(req.params.id, {
    $set: { isActive: false, revokedAt: new Date() },
  }, { new: true }).select('-keyHash -lastUsedIp');
  if (!client) return res.status(404).json({ success: false, message: 'Integration credential not found' });
  res.json({ success: true, data: client });
});
