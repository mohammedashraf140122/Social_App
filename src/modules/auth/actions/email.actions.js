const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const env = require('../../../config/env');
const { sendEmail } = require('../../../infrastructure/email/email.service');
const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { verifyOtp } = require('../../../shared/utils/otp.util');
const userRepository = require('../repositories/user.repository');
const { sendVerifyOtp } = require('../services/otp.service');

function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

class ForgotPasswordAction extends BaseAction {
  async execute({ email }) {
    const user = await userRepository.findOne({ email });
    if (!user) return { success: true, message: 'If email exists, reset link sent' };

    const token = generateResetToken();
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 3600000);
    await user.save();

    const link = `${env.appUrl}/reset-password?token=${token}`;
    await sendEmail({
      to: email,
      subject: 'Reset your password',
      html: `<p>Click to reset your password: <a href="${link}">${link}</a></p><p>Expires in 1 hour.</p>`,
    });

    return {
      success: true,
      message: 'If email exists, reset link sent',
      ...(env.nodeEnv === 'development' && { devToken: token }),
    };
  }
}

class ResetPasswordAction extends BaseAction {
  async execute({ token, newPassword }) {
    const user = await userRepository.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!user) throw new AppError('Invalid or expired reset token', 400);

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return { success: true, message: 'Password reset successfully' };
  }
}

class VerifyEmailAction extends BaseAction {
  async execute({ email, otp }) {
    const user = await userRepository.findOne({ email });
    if (!user) throw new AppError('Invalid or expired OTP', 400);
    if (user.emailVerified) return { success: true, message: 'Email already verified' };

    const valid = await verifyOtp(otp, user.emailVerifyToken);
    if (!valid || !user.emailVerifyExpires || user.emailVerifyExpires <= new Date()) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    user.emailVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyExpires = null;
    await user.save();

    return { success: true, message: 'Email verified successfully' };
  }
}

class ResendVerificationAction extends BaseAction {
  async execute(_input, { user }) {
    const dbUser = await userRepository.findById(user._id);
    if (dbUser.emailVerified) throw new AppError('Email already verified');

    const dev = await sendVerifyOtp(dbUser);
    return { success: true, message: 'OTP sent to your email', ...dev };
  }
}

class SendOtpAction extends BaseAction {
  async execute({ email }) {
    const user = await userRepository.findOne({ email });
    if (!user) return { success: true, message: 'If email exists, OTP sent' };
    if (user.emailVerified) throw new AppError('Email already verified', 400);

    const dev = await sendVerifyOtp(user);
    return { success: true, message: 'OTP sent to your email', ...dev };
  }
}

module.exports = {
  forgotPasswordAction: new ForgotPasswordAction(),
  resetPasswordAction: new ResetPasswordAction(),
  verifyEmailAction: new VerifyEmailAction(),
  resendVerificationAction: new ResendVerificationAction(),
  sendOtpAction: new SendOtpAction(),
};
