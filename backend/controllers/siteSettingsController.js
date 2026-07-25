const asyncHandler = require('express-async-handler');
const SiteSettings = require('../models/SiteSettings');
const { success } = require('../utils/apiResponse');

// GET /api/settings — public. The public site reads this to decide
// whether to render sections like Team at all.
exports.getSiteSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  success(res, 200, settings);
});

// PUT /api/settings — admin, write only.
exports.updateSiteSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  Object.assign(settings, req.body);
  await settings.save();
  success(res, 200, settings);
});
