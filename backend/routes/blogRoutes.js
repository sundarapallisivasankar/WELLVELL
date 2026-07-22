const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPost,
  createPost,
  addComment,
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/auth');

router.route('/').get(getPosts).post(protect, authorize('admin'), createPost);
router.route('/:slug').get(getPost);
router.route('/:slug/comments').post(addComment);

module.exports = router;
