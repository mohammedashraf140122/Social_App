const bcrypt = require('bcryptjs');
const env = require('../../../config/env');
const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { signAccessToken, signRefreshToken } = require('../../../shared/utils/jwt.util');
const { sanitizeUser } = require('../../../shared/utils/sanitize.util');
const userRepository = require('../repositories/user.repository');

class LoginAction extends BaseAction {
  async execute({ email, password }) {
    const user = await userRepository.findOne({ email });
    if (!user) throw new AppError('Invalid credentials', 401);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError('Invalid credentials', 401);

    if (env.requireEmailVerified && !user.emailVerified) {
      throw new AppError('Please verify your email with OTP before logging in', 403);
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    return {
      user: sanitizeUser(user),
      token: accessToken,
      refreshToken,
    };
  }
}

module.exports = new LoginAction();
