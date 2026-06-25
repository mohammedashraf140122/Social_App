const express = require('express');
const chatActions = require('../../modules/chat/actions');
const { sendNotificationAction } = require('../../modules/notification/actions');
const { chatRepository } = require('../../modules/chat/repositories/chat.repository');
const { authMiddleware, asyncHandler } = require('../../shared/middleware/asyncHandler.middleware');

const router = express.Router();

router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.getUserChatsAction.run({}, { user: req.user });
  res.json({ success: true, data });
}));

router.post('/direct/:friendId', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.getOrCreateDirectChatAction.run(
    { friendId: req.params.friendId },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

router.get('/:chatId/messages', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.getChatMessagesAction.run(
    { chatId: req.params.chatId, limit: req.query.limit },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

// sendMessage via REST (للاختبار في Postman — Socket.io للـ realtime)
router.post('/:chatId/messages', authMiddleware, asyncHandler(async (req, res) => {
  const { content } = req.body;
  const message = await chatActions.sendMessageAction.run(
    { chatId: req.params.chatId, content },
    { user: req.user }
  );

  const chat = await chatRepository.findById(req.params.chatId);
  if (chat) {
    for (const participantId of chat.participants) {
      if (participantId.toString() !== req.user._id.toString()) {
        sendNotificationAction.run({
          recipientId: participantId,
          senderId: req.user._id,
          type: 'message',
          title: req.user.displayName || req.user.username,
          body: content,
          data: { chatId: req.params.chatId, messageId: message._id.toString() },
        }).catch(() => {});
      }
    }
  }

  res.status(201).json({ success: true, data: message });
}));

router.post('/:chatId/read', authMiddleware, asyncHandler(async (req, res) => {
  const data = await chatActions.markMessagesReadAction.run(
    { chatId: req.params.chatId, messageIds: req.body.messageIds },
    { user: req.user }
  );
  res.json({ success: true, data });
}));

module.exports = router;
