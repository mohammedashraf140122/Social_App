const bcrypt = require('bcryptjs');
const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../../../shared/utils/jwt.util');
const userRepository = require('../repositories/user.repository');

class RefreshTokenAction extends BaseAction {
  async execute({ refreshToken }) {
    if (!refreshToken) throw new AppError('Refresh token required', 400);

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const user = await userRepository.findById(decoded.id);
    if (!user || !user.refreshTokenHash) {
      throw new AppError('Invalid or expired refresh token', 401);
    }

    const valid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!valid) throw new AppError('Invalid or expired refresh token', 401);

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    user.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
    await user.save();

    return { token: newAccessToken, refreshToken: newRefreshToken };
  }
}

class LogoutAction extends BaseAction {
  async execute(_input, { user }) {
    const dbUser = await userRepository.findById(user._id);
    if (dbUser) {
      dbUser.refreshTokenHash = null;
      await dbUser.save();
    }
    return { success: true, message: 'Logged out successfully' };
  }
}

module.exports = {
  refreshTokenAction: new RefreshTokenAction(),
  logoutAction: new LogoutAction(),
};
