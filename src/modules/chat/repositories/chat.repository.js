const BaseRepository = require('../../../shared/base/BaseRepository');
const Chat = require('../models/Chat.model');
const Message = require('../models/Message.model');
const Group = require('../models/Group.model');

class ChatRepository extends BaseRepository {
  constructor() {
    super(Chat);
  }

  findDirectChat(userId, friendId) {
    return this.model.findOne({
      isGroup: false,
      participants: { $all: [userId, friendId], $size: 2 },
    });
  }

  findByGroup(groupId) {
    return this.model.findOne({ group: groupId, isGroup: true });
  }

  findUserChats(userId) {
    return this.model
      .find({ participants: userId })
      .populate('participants', 'username displayName profilePic')
      .populate('group', 'name avatar')
      .populate({ path: 'lastMessage', populate: { path: 'sender', select: 'username displayName' } })
      .sort({ updatedAt: -1 });
  }

  updateLastMessage(chatId, messageId) {
    return this.model.findByIdAndUpdate(chatId, { lastMessage: messageId });
  }
}

class MessageRepository extends BaseRepository {
  constructor() {
    super(Message);
  }

  findByChat(chatId, limit = 50) {
    return this.model
      .find({ chat: chatId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('sender', 'username displayName profilePic');
  }

  populateSender(message) {
    return message.populate('sender', 'username displayName profilePic');
  }
}

class GroupRepository extends BaseRepository {
  constructor() {
    super(Group);
  }

  findByMember(userId) {
    return this.model
      .find({ members: userId })
      .populate('creator', 'username displayName profilePic')
      .populate('members', 'username displayName profilePic')
      .sort({ updatedAt: -1 });
  }
}

module.exports = {
  chatRepository: new ChatRepository(),
  messageRepository: new MessageRepository(),
  groupRepository: new GroupRepository(),
};
