// Small helpers so every controller returns the same response shape,
// which keeps the frontend's axios layer simple and predictable.

const success = (res, statusCode, data, meta = {}) => {
  return res.status(statusCode).json({ success: true, data, ...meta });
};

const created = (res, data) => success(res, 201, data);

module.exports = { success, created };
