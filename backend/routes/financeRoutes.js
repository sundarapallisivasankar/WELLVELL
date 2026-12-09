const express = require('express');
const c = require('../controllers/financeController');
const { protect, authorize, authorizeAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', protect, authorizeAdmin('read'), c.getSummary);
router.get('/ledger', protect, authorizeAdmin('read'), c.listLedger);
router.post('/ledger', protect, authorize('super-admin'), c.addLedgerEntry);
router.put('/ledger/:id', protect, authorize('super-admin'), c.updateLedgerEntry);
router.delete('/ledger/:id', protect, authorize('super-admin'), c.deleteLedgerEntry);

router.get('/projects', protect, authorizeAdmin('read'), c.listProjects);
router.post('/projects', protect, authorizeAdmin('write'), c.createProject);
router.put('/projects/:id', protect, authorizeAdmin('write'), c.updateProject);
router.post('/projects/:id/payments', protect, authorizeAdmin('write'), c.addProjectPayment);

router.get('/products', protect, authorizeAdmin('read'), c.listProducts);
router.post('/products', protect, authorizeAdmin('write'), c.createProduct);
router.post('/products/:id/build-cost', protect, authorizeAdmin('write'), c.addProductBuildCost);
router.post('/products/:id/sales', protect, authorizeAdmin('write'), c.recordProductSale);

module.exports = router;
