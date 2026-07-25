const multer = require('multer');
const asyncHandler = require('express-async-handler');
const cloudinary = require('../config/cloudinary');

const storage = multer.memoryStorage();
const multerUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image uploads are allowed'));
    }
    cb(null, true);
  },
});

const streamUpload = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

// multipart/form-data has no concept of a nested object - the admin
// UI JSON.stringifies fields like `socials` before appending them, so
// this undoes that on the way in. Plain strings that aren't valid
// JSON are left untouched.
const parseJsonFields = (req, res, next) => {
  Object.entries(req.body).forEach(([key, value]) => {
    if (typeof value === 'string' && (value.startsWith('{') || value.startsWith('['))) {
      try {
        req.body[key] = JSON.parse(value);
      } catch {
        // not actually JSON - leave it as a plain string
      }
    }
  });
  next();
};

/**
 * uploadImage('photo', 'photoUrl') returns middleware that: accepts a
 * multipart field named 'photo', uploads it to Cloudinary, and sets
 * req.body.photoUrl to the resulting URL - so the existing generic
 * CRUD factory (createOne/updateOne) picks it up with zero controller
 * changes. If no file is sent (e.g. editing without changing the
 * photo), it's a no-op and the existing URL in req.body is left alone.
 */
const uploadImage = (fieldName, targetField, folder = 'wellvell') => [
  multerUpload.single(fieldName),
  parseJsonFields,
  asyncHandler(async (req, res, next) => {
    if (!req.file) return next();
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      res.statusCode = 500;
      throw new Error('Image uploads are not configured yet (missing Cloudinary credentials)');
    }
    const result = await streamUpload(req.file.buffer, folder);
    req.body[targetField] = result.secure_url;
    next();
  }),
];

module.exports = { uploadImage };
