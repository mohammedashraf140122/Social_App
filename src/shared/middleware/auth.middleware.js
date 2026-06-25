const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const User = require('../../modules/auth/models/User.model');

async function getUserFromToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), env.jwtSecret);
    return User.findById(decoded.id).select('-password');
  } catch {
    return null;
  }
}

function requireAuth(user) {
  if (!user) throw new Error('Authentication required');
  return user;
}

module.exports = { getUserFromToken, requireAuth };
