const jwt = require('jsonwebtoken');
const env = require('../../config/env');

function signAccessToken(user) {
  return jwt.sign({ id: user._id, email: user.email, type: 'access' }, env.jwtSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });
}

function signRefreshToken(user) {
  return jwt.sign({ id: user._id, email: user.email, type: 'refresh' }, env.jwtSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
  });
}

function signToken(user) {
  return signAccessToken(user);
}

function verifyToken(token) {
  const decoded = jwt.verify(token.replace('Bearer ', ''), env.jwtSecret);
  if (decoded.type && decoded.type !== 'access') {
    throw new Error('Invalid access token');
  }
  return decoded;
}

function verifyRefreshToken(token) {
  const decoded = jwt.verify(token.replace('Bearer ', ''), env.jwtSecret);
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}

module.exports = {
  signToken,
  signAccessToken,
  signRefreshToken,
  verifyToken,
  verifyRefreshToken,
};
