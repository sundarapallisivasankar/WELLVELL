const express = require('express');
const router = express.Router();
const {
  createAdmin,
  getAdmins,
  updateAdminPermissions,
  blockAdmin,
  unblockAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Every route here is super-admin only - this is how the super-admin
// manages other admins' access.
router.use(protect, authorize('super-admin'));

router.route('/').get(getAdmins).post(createAdmin);
router.put('/:id/permissions', updateAdminPermissions);
router.put('/:id/block', blockAdmin);
router.put('/:id/unblock', unblockAdmin);

module.exports = router;
