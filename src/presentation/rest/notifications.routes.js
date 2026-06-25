const express = require('express');
const notificationActions = require('../../modules/notification/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const data = await notificationActions.getNotificationsAction.run({ limit: req.query.limit }, { user: req.user });
  res.json({ success: true, data });
}));

router.get('/unread-count', authMiddleware, asyncHandler(async (req, res) => {
  const data = await notificationActions.getUnreadCountAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.patch('/:id/read', authMiddleware, asyncHandler(async (req, res) => {
  const data = await notificationActions.markNotificationReadAction.run(
    { notificationId: req.params.id },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.patch('/read-all', authMiddleware, asyncHandler(async (req, res) => {
  const data = await notificationActions.markAllNotificationsReadAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

module.exports = router;
