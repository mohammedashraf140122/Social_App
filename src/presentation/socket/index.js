const { verifyToken } = require('../../shared/utils/jwt.util');
const { addSocketId, removeSocketId, getSocketIds } = require('../../shared/services/presence.service');
const chatActions = require('../../modules/chat/actions');
const authActions = require('../../modules/auth/actions');
const { sendNotificationAction } = require('../../modules/notification/actions');
const { chatRepository } = require('../../modules/chat/repositories/chat.repository');
const User = require('../../modules/auth/models/User.model');

/**
 * Socket.io — Messenger-style chat (friends + groups)
 *
 * Flow:
 * 1. FE connects with JWT → auth middleware
 * 2. BE emits connection:success { profile, friends, groups, socketIds }
 * 3. FE joinChat / joinGroup → sendMessage / sendGroupMessage
 * 4. cache: socketIds:{userId} → [id1, id2, ...]
 * 5. disconnect → remove socketId from cache
 */

function socketAuthMiddleware(socket, next) {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) return next(new Error('Authentication required'));
    const decoded = verifyToken(token);
    User.findById(decoded.id)
      .select('-password')
      .populate('friends', 'username displayName profilePic')
      .populate('groups', 'name description avatar members')
      .then((user) => {
        if (!user) return next(new Error('User not found'));
        socket.user = user;
        next();
      })
      .catch((err) => next(new Error(`Auth failed: ${err.message}`)));
  } catch (err) {
    next(new Error(`Auth failed: ${err.message}`));
  }
}

function registerConnectionHandler(io, socket) {
  const userId = socket.user._id.toString();
  const socketIds = addSocketId(userId, socket.id);

  console.log(`🔌 Socket connected: ${socket.user.username} (${socket.id})`);
  console.log(`📦 Cache socketIds:${userId} →`, socketIds);

  authActions.getProfileAction.run({ userId }).then((profile) => {
    socket.emit('connection:success', {
      message: 'Connected successfully',
      userId,
      socketId: socket.id,
      socketIds: getSocketIds(userId),
      profile,
      friends: socket.user.friends,
      groups: socket.user.groups,
    });
  });

  io.emit('userOnline', { userId, username: socket.user.username });

  socket.on('joinChat', ({ chatId }) => {
    socket.join(`chat:${chatId}`);
    socket.emit('joinedChat', { chatId });
  });

  socket.on('joinGroup', ({ groupId }) => {
    socket.join(`group:${groupId}`);
    socket.emit('joinedGroup', { groupId });
  });

  socket.on('typingStart', ({ chatId }) => {
    socket.to(`chat:${chatId}`).emit('userTyping', { chatId, userId, username: socket.user.username });
  });

  socket.on('typingStop', ({ chatId }) => {
    socket.to(`chat:${chatId}`).emit('userStoppedTyping', { chatId, userId });
  });

  socket.on('markAsRead', async ({ chatId, messageIds }, callback) => {
    try {
      const result = await chatActions.markMessagesReadAction.run({ chatId, messageIds }, { user: socket.user });
      io.to(`chat:${chatId}`).emit('messagesRead', { chatId, userId, messageIds });
      if (typeof callback === 'function') callback({ success: true, ...result });
    } catch (err) {
      if (typeof callback === 'function') callback({ success: false, error: err.message });
    }
  });

  socket.on('sendMessage', async ({ chatId, content }, callback) => {
    try {
      const message = await chatActions.sendMessageAction.run({ chatId, content }, { user: socket.user });
      io.to(`chat:${chatId}`).emit('messageReceived', message);
      socket.emit('messageSent', { success: true, message });

      const chat = await chatRepository.findById(chatId);
      if (chat) {
        for (const participantId of chat.participants) {
          if (participantId.toString() !== userId) {
            sendNotificationAction.run({
              recipientId: participantId,
              senderId: socket.user._id,
              type: 'message',
              title: socket.user.displayName || socket.user.username,
              body: content,
              data: { chatId, messageId: message._id.toString() },
            }).catch(() => {});
          }
        }
      }

      if (typeof callback === 'function') callback({ success: true, message });
    } catch (err) {
      socket.emit('messageSent', { success: false, error: err.message });
      if (typeof callback === 'function') callback({ success: false, error: err.message });
    }
  });

  socket.on('sendGroupMessage', async ({ groupId, content }, callback) => {
    try {
      const chat = await chatActions.getOrCreateGroupChatAction.run({ groupId });
      const message = await chatActions.sendMessageAction.run({ chatId: chat._id, content }, { user: socket.user });
      io.to(`group:${groupId}`).emit('groupMessageReceived', message);
      socket.emit('groupMessageSent', { success: true, message });

      const chatDoc = await chatRepository.findById(chat._id);
      if (chatDoc) {
        for (const participantId of chatDoc.participants) {
          if (participantId.toString() !== userId) {
            sendNotificationAction.run({
              recipientId: participantId,
              senderId: socket.user._id,
              type: 'message',
              title: `${socket.user.displayName} (Group)`,
              body: content,
              data: { groupId, chatId: chat._id.toString(), messageId: message._id.toString() },
            }).catch(() => {});
          }
        }
      }

      if (typeof callback === 'function') callback({ success: true, message });
    } catch (err) {
      socket.emit('groupMessageSent', { success: false, error: err.message });
      if (typeof callback === 'function') callback({ success: false, error: err.message });
    }
  });

  socket.on('disconnect', async () => {
    const remaining = removeSocketId(userId, socket.id);
    console.log(`🔌 Socket disconnected: ${socket.user.username} — cache socketIds:${userId} →`, remaining);
    await User.findByIdAndUpdate(userId, { lastSeen: new Date() });
    if (remaining.length === 0) {
      io.emit('userOffline', { userId, lastSeen: new Date().toISOString() });
    }
  });
}

function setupSocket(io) {
  io.use(socketAuthMiddleware);
  io.on('connection', (socket) => registerConnectionHandler(io, socket));
}

module.exports = { setupSocket };
