const express = require('express');
const authActions = require('../../modules/auth/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');
const { otpLimiter } = require('../../shared/middleware/rateLimit.middleware');
const {
  validateBody,
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resetPasswordSchema,
  sendOtpSchema,
  forgotPasswordSchema,
  refreshTokenSchema,
} = require('../../shared/validators/auth.validator');

const router = express.Router();

router.post('/register', otpLimiter, validateBody(registerSchema), asyncHandler(async (req, res) => {
  const data = await authActions.registerAction.run(req.body);
  res.status(201).json({ success: true, data });
}));

router.post('/login', validateBody(loginSchema), asyncHandler(async (req, res) => {
  const data = await authActions.loginAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/send-otp', otpLimiter, validateBody(sendOtpSchema), asyncHandler(async (req, res) => {
  const data = await authActions.sendOtpAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/verify-email', validateBody(verifyEmailSchema), asyncHandler(async (req, res) => {
  const data = await authActions.verifyEmailAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/refresh', validateBody(refreshTokenSchema), asyncHandler(async (req, res) => {
  const data = await authActions.refreshTokenAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/logout', authMiddleware, asyncHandler(async (req, res) => {
  const data = await authActions.logoutAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/forgot-password', validateBody(forgotPasswordSchema), asyncHandler(async (req, res) => {
  const data = await authActions.forgotPasswordAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/reset-password', validateBody(resetPasswordSchema), asyncHandler(async (req, res) => {
  const data = await authActions.resetPasswordAction.run(req.body);
  res.json({ success: true, data });
}));

router.post('/resend-verification', authMiddleware, otpLimiter, asyncHandler(async (req, res) => {
  const data = await authActions.resendVerificationAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

module.exports = router;
