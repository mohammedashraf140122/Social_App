const { getUserFromToken, requireAuth } = require('./auth.middleware');

async function authMiddleware(req, res, next) {
  try {
    const user = await getUserFromToken(req.headers.authorization || '');
    requireAuth(user);
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: err.message });
  }
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    });
  };
}

module.exports = { authMiddleware, asyncHandler };
