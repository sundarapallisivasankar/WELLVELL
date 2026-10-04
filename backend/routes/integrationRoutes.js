const express = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('../controllers/integrationController');
const { authenticateIntegration, requireIntegrationScope } = require('../middleware/integrationAuth');

const router = express.Router();
const integrationLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Integration request limit exceeded' },
});

router.use(integrationLimiter, authenticateIntegration);
router.get('/capabilities', controller.capabilities);
router.get('/summary', requireIntegrationScope('summary:read'), controller.summary);
router.get('/portfolio-projects', requireIntegrationScope('content:read'), controller.portfolioProjects);
router.get('/quotes', requireIntegrationScope('leads:read'), controller.quotes);
router.get('/contacts', requireIntegrationScope('leads:read'), controller.contacts);
router.get('/hiring/summary', requireIntegrationScope('hiring:read'), controller.hiringSummary);
router.get('/hiring/jobs', requireIntegrationScope('hiring:read'), controller.jobs);
router.get('/hiring/applications', requireIntegrationScope('hiring:read'), controller.applications);
router.get('/hiring/interviews', requireIntegrationScope('hiring:read'), controller.interviews);
router.get('/hiring/employees/summary', requireIntegrationScope('hiring:read'), controller.employeeSummary);
router.get('/hiring/overdue', requireIntegrationScope('hiring:read'), controller.overdue);
router.get('/events', requireIntegrationScope('events:read'), controller.events);

module.exports = router;
