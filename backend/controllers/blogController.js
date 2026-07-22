const asyncHandler = require('express-async-handler');
const Blog = require('../models/Blog');
const { success, created } = require('../utils/apiResponse');

// GET /api/blog — public, published posts only, supports ?search=
exports.getPosts = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const posts = await Blog.find(filter)
    .select('-content -comments')
    .sort('-publishedAt');
  success(res, 200, posts, { count: posts.length });
});

// GET /api/blog/:slug — public, full post + comments
exports.getPost = asyncHandler(async (req, res) => {
  const post = await Blog.findOne({ slug: req.params.slug, isPublished: true });
  if (!post) {
    res.statusCode = 404;
    throw new Error('Post not found');
  }
  success(res, 200, post);
});

// POST /api/blog — future admin-only (no CMS UI built yet, API is ready)
exports.createPost = asyncHandler(async (req, res) => {
  const post = await Blog.create(req.body);
  created(res, post);
});

// POST /api/blog/:slug/comments — public, adds a comment to a post
exports.addComment = asyncHandler(async (req, res) => {
  const post = await Blog.findOne({ slug: req.params.slug });
  if (!post) {
    res.statusCode = 404;
    throw new Error('Post not found');
  }
  post.comments.push(req.body);
  await post.save();
  created(res, post.comments[post.comments.length - 1]);
});
