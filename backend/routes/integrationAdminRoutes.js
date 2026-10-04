const express = require('express');
const { listIntegrationClients, createIntegrationClient, revokeIntegrationClient } = require('../controllers/integrationAdminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('super-admin'));
router.get('/', listIntegrationClients);
router.post('/', createIntegrationClient);
router.delete('/:id', revokeIntegrationClient);

module.exports = router;
