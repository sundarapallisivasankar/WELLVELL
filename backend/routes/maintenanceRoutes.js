const express = require('express');
const c = require('../controllers/maintenanceController');
const { protect, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorizeAdmin('read'), c.listProjects);
router.post('/', protect, authorizeAdmin('write'), c.createProject);
router.put('/:id', protect, authorizeAdmin('write'), c.updateProject);
router.delete('/:id', protect, authorizeAdmin('write'), c.deleteProject);
router.post('/:id/pay', protect, authorizeAdmin('write'), c.recordPaymentAndRevoke);
router.post('/:id/suspend', protect, authorizeAdmin('write'), c.suspendNow);
router.post('/:id/resume', protect, authorizeAdmin('write'), c.resumeNow);

module.exports = router;
