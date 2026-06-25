const rateLimit = require('express-rate-limit');
const env = require('../../config/env');

const apiLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, error: 'Too many auth attempts' },
});

const otpLimiter = rateLimit({
  windowMs: env.otpRateLimit.windowMs,
  max: env.otpRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many OTP requests. Try again later.' },
});

module.exports = { apiLimiter, authLimiter, otpLimiter };
