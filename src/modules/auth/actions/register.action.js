const bcrypt = require('bcryptjs');
const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { signAccessToken, signRefreshToken } = require('../../../shared/utils/jwt.util');
const { sanitizeUser } = require('../../../shared/utils/sanitize.util');
const userRepository = require('../repositories/user.repository');
const { sendVerifyOtp } = require('../services/otp.service');

class RegisterAction extends BaseAction {
  async execute({ username, email, password, displayName }) {
    const existing = await userRepository.findByEmailOrUsername(email, username);
    if (existing) throw new AppError('User already exists');

    const hashed = await bcrypt.hash(password, 10);

    const user = await userRepository.create({
      username,
      email,
      password: hashed,
      displayName: displayName || username,
    });

    const dev = await sendVerifyOtp(user);

    return {
      user: sanitizeUser(user),
      message: 'OTP sent to your email. Verify before logging in.',
      ...dev,
    };
  }
}

module.exports = new RegisterAction();
