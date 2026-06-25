const BaseRepository = require('../../../shared/base/BaseRepository');
const Notification = require('../models/Notification.model');

class NotificationRepository extends BaseRepository {
  constructor() {
    super(Notification);
  }

  findByRecipient(recipientId, limit = 30) {
    return this.model
      .find({ recipient: recipientId })
      .populate('sender', 'username displayName profilePic')
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  markAsRead(id, recipientId) {
    return this.model.findOneAndUpdate(
      { _id: id, recipient: recipientId },
      { read: true },
      { new: true }
    );
  }

  markAllAsRead(recipientId) {
    return this.model.updateMany({ recipient: recipientId, read: false }, { read: true });
  }

  countUnread(recipientId) {
    return this.model.countDocuments({ recipient: recipientId, read: false });
  }
}

module.exports = new NotificationRepository();
