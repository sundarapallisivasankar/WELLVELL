const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, getMe, changePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

router.post('/register', registerValidation, validate, register);
router.post('/login', body('email').isEmail(), body('password').notEmpty(), validate, login);
router.get('/me', protect, getMe);
router.put('/password', protect, body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 8 }), validate, changePassword);

module.exports = router;
