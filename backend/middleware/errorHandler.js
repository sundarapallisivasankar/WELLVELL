// Centralized error handler. Any thrown error (including Mongoose
// validation/cast errors) ends up here with a consistent JSON shape.
const errorHandler = (err, req, res, next) => {
  // Controllers throughout this codebase signal the intended status by
  // setting res.statusCode directly before throwing (e.g.
  // `res.statusCode = 404; throw new Error('Not found')`), not by
  // attaching .statusCode to the Error itself - so that has to be
  // checked first. res.statusCode defaults to 200, so anything still
  // sitting at 200 here means nothing set it and this is a genuine
  // unexpected error.
  let statusCode = err.statusCode && err.statusCode !== 200 ? err.statusCode : res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = `Duplicate value for field: ${field}`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  const logContext = `${req.method} ${req.originalUrl} -> ${statusCode}`;
  if (statusCode >= 500) console.error(`[errorHandler] ${logContext}:`, err.stack || message);
  else if (process.env.NODE_ENV !== 'test') console.warn(`[errorHandler] ${logContext}: ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = errorHandler;
