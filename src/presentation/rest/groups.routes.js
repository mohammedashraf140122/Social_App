const express = require('express');
const chatActions = require('../../modules/chat/actions');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.getUserGroupsAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { name, description, memberIds } = req.body;
  const data = await chatActions.createGroupAction.run({ name, description, memberIds }, { user: req.user });
  res.status(201).json({ success: true, data });
}));

router.patch('/:groupId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.updateGroupAction.run(
    { groupId: req.params.groupId, ...req.body },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.post('/:groupId/members', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.addGroupMemberAction.run(
    { groupId: req.params.groupId, memberId: req.body.memberId },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.delete('/:groupId/members/:memberId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.removeGroupMemberAction.run(
    { groupId: req.params.groupId, memberId: req.params.memberId },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.post('/:groupId/leave', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.leaveGroupAction.run({ groupId: req.params.groupId }, { user: req.user });
  res.json({ success: true, data });
}));

module.exports = router;
