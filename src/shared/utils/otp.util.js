const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const env = require('../../config/env');

const OTP_LENGTH = 6;
const OTP_EXPIRY_MS = env.otpExpiryMinutes * 60 * 1000;

function generateOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
}

async function verifyOtp(otp, hashedOtp) {
  if (!otp || !hashedOtp) return false;
  return bcrypt.compare(String(otp), hashedOtp);
}

function otpExpiresAt() {
  return new Date(Date.now() + OTP_EXPIRY_MS);
}

function formatOtpExpiryLabel() {
  const minutes = env.otpExpiryMinutes;
  if (minutes >= 60 && minutes % 60 === 0) {
    const hours = minutes / 60;
    return hours === 1 ? '1 hour' : `${hours} hours`;
  }
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

module.exports = {
  OTP_LENGTH,
  OTP_EXPIRY_MS,
  generateOtp,
  hashOtp,
  verifyOtp,
  otpExpiresAt,
  formatOtpExpiryLabel,
};
