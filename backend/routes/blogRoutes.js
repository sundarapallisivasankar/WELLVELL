const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPost,
  createPost,
  addComment,
} = require('../controllers/blogController');
const { protect, authorizeAdmin } = require('../middleware/auth');

router.route('/').get(getPosts).post(protect, authorizeAdmin('write'), createPost);
router.route('/:slug').get(getPost);
router.route('/:slug/comments').post(addComment);

module.exports = router;
