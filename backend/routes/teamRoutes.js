const express = require('express');
const router = express.Router();
const {
  getTeamMembers,
  getTeamMember,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require('../controllers/teamController');
const { protect, authorizeAdmin, attachUserIfPresent } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

// 'photo' is the multipart field name the admin portal's team-member
// form sends the file under; a successful upload sets req.body.photoUrl
// before createTeamMember/updateTeamMember run.
router
  .route('/')
  .get(attachUserIfPresent, getTeamMembers)
  .post(protect, authorizeAdmin('write'), ...uploadImage('photo', 'photoUrl', 'wellvell/team'), createTeamMember);
router
  .route('/:id')
  .get(getTeamMember)
  .put(protect, authorizeAdmin('write'), ...uploadImage('photo', 'photoUrl', 'wellvell/team'), updateTeamMember)
  .delete(protect, authorizeAdmin('write'), deleteTeamMember);

module.exports = router;
