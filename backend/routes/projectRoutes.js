const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

router
  .route('/')
  .get(attachUserIfPresent, getProjects)
  .post(protect, authorizeAdmin('write'), ...uploadImage('coverImage', 'coverImage', 'wellvell/projects'), createProject);
router
  .route('/:id')
  .get(getProject)
  .put(protect, authorizeAdmin('write'), ...uploadImage('coverImage', 'coverImage', 'wellvell/projects'), updateProject)
  .delete(protect, authorizeAdmin('write'), deleteProject);

module.exports = router;
