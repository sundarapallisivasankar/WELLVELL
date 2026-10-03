const express = require('express');
const rateLimit = require('express-rate-limit');
const c = require('../controllers/hiringController');
const { protect, authorizeAdmin } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const router = express.Router();

const applicationLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many application attempts. Please try again later.' } });

router.get('/jobs', c.listPublicJobs);
router.get('/captcha', applicationLimiter, c.createCaptcha);
router.get('/jobs/:slug', c.getPublicJob);
router.post('/jobs/:slug/apply', applicationLimiter, c.submitApplication);
router.get('/certificates/verify/:code', c.verifyCertificate);

router.use('/admin', protect, authorizeAdmin('read'));
router.get('/admin/dashboard', c.dashboard);
router.get('/admin/jobs', c.listJobsAdmin);
router.post('/admin/jobs', authorizeAdmin('write'), c.createJob);
router.put('/admin/jobs/:id', authorizeAdmin('write'), c.updateJob);
router.delete('/admin/jobs/:id', authorizeAdmin('write'), c.deleteJob);
router.get('/admin/applications', c.listApplications);
router.get('/admin/applications/:id', c.getApplication);
router.put('/admin/applications/:id', authorizeAdmin('write'), c.updateApplication);
router.post('/admin/applications/:id/interviews', authorizeAdmin('write'), c.addInterview);
router.post('/admin/applications/:id/email', authorizeAdmin('write'), c.sendCandidateEmail);
router.post('/admin/applications/:id/hire', authorizeAdmin('write'), c.hireCandidate);
router.put('/admin/applications/:id/employee-fields', authorizeAdmin('write'), c.updateEmployeeApplicationFields);
router.get('/admin/certificates/candidates', c.listCertificateCandidates);
router.get('/admin/certificates/template/:type', c.getCertificateTemplate);
router.put('/admin/certificates/template/:type', authorizeAdmin('write'), ...uploadImage('signature', 'signatureUrl', 'wellvell/certificates/signatures'), c.saveCertificateTemplate);
router.post('/admin/certificates/preview', authorizeAdmin('write'), c.previewCertificate);
router.post('/admin/certificates', authorizeAdmin('write'), c.generateCertificate);
router.get('/admin/certificates', c.listCertificates);
router.post('/admin/certificates/:id/invalidate', authorizeAdmin('write'), c.invalidateCertificate);
router.delete('/admin/certificates/:id', authorizeAdmin('write'), c.deleteCertificate);
router.get('/admin/certificates/:id/pdf', c.downloadCertificate);
router.post('/admin/certificates/:id/send', authorizeAdmin('write'), c.sendCertificate);
router.get('/admin/employees', c.listEmployees);
router.get('/admin/employees/:id', c.getEmployee);
router.put('/admin/employees/:id', authorizeAdmin('write'), c.updateEmployee);

module.exports = router;
