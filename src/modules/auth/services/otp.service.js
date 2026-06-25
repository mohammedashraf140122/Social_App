const env = require('../../../config/env');
const { sendEmail } = require('../../../infrastructure/email/email.service');
const { otpEmail } = require('../../../infrastructure/email/email.templates');
const { generateOtp, hashOtp, otpExpiresAt } = require('../../../shared/utils/otp.util');

async function sendVerifyOtp(user) {
  const otp = generateOtp();
  user.emailVerifyToken = await hashOtp(otp);
  user.emailVerifyExpires = otpExpiresAt();
  await user.save();

  const { subject, html } = otpEmail({ otp });
  await sendEmail({ to: user.email, subject, html });

  return env.nodeEnv === 'development' ? { devOtp: otp } : {};
}

module.exports = { sendVerifyOtp };
