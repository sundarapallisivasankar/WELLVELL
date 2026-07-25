const express = require('express');
const router = express.Router();
const {
  getEmailTemplates,
  getEmailTemplate,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  sendTestEmail,
  previewEmailTemplate,
} = require('../controllers/emailTemplateController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.use(protect, authorizeAdmin('read'));

router.get('/', getEmailTemplates);
router.get('/:key', getEmailTemplate);
router.get('/:key/preview', previewEmailTemplate);
router.post('/', authorizeAdmin('write'), createEmailTemplate);
router.put('/:key', authorizeAdmin('write'), updateEmailTemplate);
router.delete('/:key', authorizeAdmin('write'), deleteEmailTemplate);
router.post('/:key/test', authorizeAdmin('write'), sendTestEmail);

module.exports = router;
