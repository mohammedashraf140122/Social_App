const express = require('express');
const friendActions = require('../../modules/friend/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.getFriendsAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.get('/blocked', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.getBlockedUsersAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.get('/requests', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.getPendingRequestsAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/requests', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.sendFriendRequestAction.run(
    { receiverId: req.body.receiverId },
    { user: req.user }
  );
  res.status(201).json({ success: true, data });
}));

router.patch('/requests/:requestId/accept', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.acceptFriendRequestAction.run(
    { requestId: req.params.requestId },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.patch('/requests/:requestId/decline', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.declineFriendRequestAction.run(
    { requestId: req.params.requestId },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.post('/block', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.blockUserAction.run({ targetId: req.body.targetId }, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/unblock', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.unblockUserAction.run({ targetId: req.body.targetId }, { user: req.user });
  res.json({ success: true, data });
}));

router.delete('/:friendId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await friendActions.unfriendAction.run({ friendId: req.params.friendId }, { user: req.user });
  res.json({ success: true, data });
}));

module.exports = router;
