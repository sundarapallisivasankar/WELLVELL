const { validationResult } = require('express-validator');

// Runs after an express-validator chain; turns validation failures
// into a single, clean 400 response instead of scattering checks.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.statusCode = 400;
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    throw new Error(message);
  }
  next();
};

module.exports = validate;
