const BaseAction = require('../../../shared/base/BaseAction');
const notificationRepository = require('../repositories/notification.repository');
const userRepository = require('../../auth/repositories/user.repository');
const fcmService = require('../../../infrastructure/firebase/fcm.service');

class SendNotificationAction extends BaseAction {
  async execute({ recipientId, senderId, type, title, body, data = {} }) {
    const notification = await notificationRepository.create({
      recipient: recipientId,
      sender: senderId,
      type,
      title,
      body,
      data,
    });

    const recipient = await userRepository.findById(recipientId);
    if (recipient?.fcmTokens?.length) {
      await fcmService.sendToTokens(recipient.fcmTokens, {
        title,
        body,
        data: { type, ...data, notificationId: notification._id.toString() },
      });
    }

    await fcmService.syncToRealtimeDB(
      `notifications/${recipientId}/${notification._id}`,
      { type, title, body, read: false, createdAt: Date.now() }
    );

    return notification;
  }
}

class GetNotificationsAction extends BaseAction {
  async execute({ limit = 30 }, { user }) {
    return notificationRepository.findByRecipient(user._id, limit);
  }
}

class MarkNotificationReadAction extends BaseAction {
  async execute({ notificationId }, { user }) {
    return notificationRepository.markAsRead(notificationId, user._id);
  }
}

class MarkAllNotificationsReadAction extends BaseAction {
  async execute(_input, { user }) {
    await notificationRepository.markAllAsRead(user._id);
    return { success: true, message: 'All notifications marked as read' };
  }
}

class GetUnreadCountAction extends BaseAction {
  async execute(_input, { user }) {
    const count = await notificationRepository.countUnread(user._id);
    return { count };
  }
}

module.exports = {
  sendNotificationAction: new SendNotificationAction(),
  getNotificationsAction: new GetNotificationsAction(),
  markNotificationReadAction: new MarkNotificationReadAction(),
  markAllNotificationsReadAction: new MarkAllNotificationsReadAction(),
  getUnreadCountAction: new GetUnreadCountAction(),
};
