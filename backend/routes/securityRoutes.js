const express = require('express');
const router = express.Router();
const {
  getSecurityEvents,
  getBlockedIPs,
  blockIP,
  unblockIP,
} = require('../controllers/securityController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.use(protect, authorizeAdmin('read'));

router.get('/events', getSecurityEvents);
router.route('/blocked-ips').get(getBlockedIPs).post(authorizeAdmin('write'), blockIP);
router.delete('/blocked-ips/:id', authorizeAdmin('write'), unblockIP);

module.exports = router;
