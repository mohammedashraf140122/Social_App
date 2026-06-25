function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.emailVerifyToken;
  delete obj.emailVerifyExpires;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  delete obj.refreshTokenHash;
  return obj;
}

module.exports = { sanitizeUser };
