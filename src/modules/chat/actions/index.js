const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { chatRepository, messageRepository, groupRepository } = require('../repositories/chat.repository');
const userRepository = require('../../auth/repositories/user.repository');

class GetOrCreateDirectChatAction extends BaseAction {
  async execute({ friendId }, { user }) {
    let chat = await chatRepository.findDirectChat(user._id, friendId);
    if (!chat) {
      chat = await chatRepository.create({ participants: [user._id, friendId], isGroup: false });
    }
    return chat;
  }
}

class GetOrCreateGroupChatAction extends BaseAction {
  async execute({ groupId }) {
    let chat = await chatRepository.findByGroup(groupId);
    if (!chat) {
      const group = await groupRepository.findById(groupId);
      if (!group) throw new AppError('Group not found', 404);
      chat = await chatRepository.create({
        participants: group.members,
        isGroup: true,
        group: groupId,
      });
    }
    return chat;
  }
}

class SendMessageAction extends BaseAction {
  async execute({ chatId, content }, { user }) {
    const chat = await chatRepository.findById(chatId);
    if (!chat) throw new AppError('Chat not found', 404);
    if (!chat.participants.some((p) => p.toString() === user._id.toString())) {
      throw new AppError('Not a participant', 403);
    }
    const message = await messageRepository.create({
      chat: chatId,
      sender: user._id,
      content,
      readBy: [user._id],
    });
    await chatRepository.updateLastMessage(chatId, message._id);
    return messageRepository.populateSender(message);
  }
}

class GetChatMessagesAction extends BaseAction {
  async execute({ chatId, limit = 50 }, { user }) {
    const chat = await chatRepository.findById(chatId);
    if (!chat) throw new AppError('Chat not found', 404);
    if (!chat.participants.some((p) => p.toString() === user._id.toString())) {
      throw new AppError('Not a participant', 403);
    }
    return messageRepository.findByChat(chatId, limit);
  }
}

class GetUserChatsAction extends BaseAction {
  async execute(_input, { user }) {
    return chatRepository.findUserChats(user._id);
  }
}

class CreateGroupAction extends BaseAction {
  async execute({ name, description, memberIds = [] }, { user }) {
    const members = [...new Set([user._id.toString(), ...memberIds.map(String)])];
    const group = await groupRepository.create({
      name,
      description,
      creator: user._id,
      members,
    });
    await userRepository.addToGroups(members, group._id);
    const chat = await chatRepository.create({
      participants: members,
      isGroup: true,
      group: group._id,
    });
    return { group, chat };
  }
}

module.exports = {
  getOrCreateDirectChatAction: new GetOrCreateDirectChatAction(),
  getOrCreateGroupChatAction: new GetOrCreateGroupChatAction(),
  sendMessageAction: new SendMessageAction(),
  getChatMessagesAction: new GetChatMessagesAction(),
  getUserChatsAction: new GetUserChatsAction(),
  createGroupAction: new CreateGroupAction(),
  getUserGroupsAction: require('./getUserGroups.action'),
  ...require('./group.actions'),
};
