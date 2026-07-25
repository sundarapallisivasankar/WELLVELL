const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const {
  trackPageView,
  getOverview,
  getVisitors,
  getVisitorJourney,
} = require('../controllers/analyticsController');
const { protect, authorizeAdmin } = require('../middleware/auth');

// Generous but not unlimited - a real visitor navigating the site
// won't come close to this; a scripted hammering of the endpoint will.
const trackLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/track', trackLimiter, trackPageView);

router.get('/overview', protect, authorizeAdmin('read'), getOverview);
router.get('/visitors', protect, authorizeAdmin('read'), getVisitors);
router.get('/visitors/:visitorId', protect, authorizeAdmin('read'), getVisitorJourney);

module.exports = router;
