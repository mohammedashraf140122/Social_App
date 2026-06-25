const express = require('express');
const authActions = require('../../modules/auth/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');
const { isUserOnline, getOnlineUserIds } = require('../../shared/services/presence.service');
const userRepository = require('../../modules/auth/repositories/user.repository');

const router = express.Router();

router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const data = await authActions.getProfileAction.run({ userId: req.user._id });
  res.json({ success: true, data: { ...data, isOnline: isUserOnline(req.user._id.toString()) } });
}));

router.get('/profile/:userId', asyncHandler(async (req, res) => {
  const data = await authActions.getProfileAction.run({ userId: req.params.userId });
  res.json({ success: true, data: { ...data, isOnline: isUserOnline(req.params.userId) } });
}));

router.patch('/profile', authMiddleware, asyncHandler(async (req, res) => {
  const data = await authActions.updateProfileAction.run(req.body, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/fcm-token', authMiddleware, asyncHandler(async (req, res) => {
  const data = await authActions.saveFcmTokenAction.run({ token: req.body.token }, { user: req.user });
  res.json({ success: true, data });
}));

router.get('/search', asyncHandler(async (req, res) => {
  const data = await authActions.searchUsersAction.run({ query: req.query.q, limit: req.query.limit });
  res.json({ success: true, data });
}));

router.get('/online', asyncHandler(async (_req, res) => {
  const ids = getOnlineUserIds();
  const users = ids.length
    ? await userRepository.model.find({ _id: { $in: ids } }).select('username displayName profilePic')
    : [];
  res.json({ success: true, data: users });
}));

module.exports = router;
