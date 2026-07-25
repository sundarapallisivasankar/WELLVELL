const express = require('express');
const router = express.Router();
const { getSiteSettings, updateSiteSettings } = require('../controllers/siteSettingsController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.get('/', getSiteSettings);
router.put('/', protect, authorizeAdmin('write'), updateSiteSettings);

module.exports = router;
