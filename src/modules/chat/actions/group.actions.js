const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { chatRepository, messageRepository, groupRepository } = require('../repositories/chat.repository');
const userRepository = require('../../auth/repositories/user.repository');

class MarkMessagesReadAction extends BaseAction {
  async execute({ chatId, messageIds }, { user }) {
    const chat = await chatRepository.findById(chatId);
    if (!chat) throw new AppError('Chat not found', 404);
    if (!chat.participants.some((p) => p.toString() === user._id.toString())) {
      throw new AppError('Not a participant', 403);
    }

    const filter = { chat: chatId, _id: messageIds?.length ? { $in: messageIds } : { $exists: true } };
    const messages = await messageRepository.model.find(filter);

    for (const msg of messages) {
      if (!msg.readBy.some((id) => id.toString() === user._id.toString())) {
        msg.readBy.push(user._id);
        await msg.save();
      }
    }

    return { success: true, readCount: messages.length };
  }
}

class AddGroupMemberAction extends BaseAction {
  async execute({ groupId, memberId }, { user }) {
    const group = await groupRepository.findById(groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.creator.toString() !== user._id.toString()) {
      throw new AppError('Only creator can add members', 403);
    }
    if (!group.members.some((m) => m.toString() === memberId.toString())) {
      group.members.push(memberId);
      await group.save();
      await userRepository.addToGroups([memberId], group._id);
      const chat = await chatRepository.findByGroup(groupId);
      if (chat && !chat.participants.some((p) => p.toString() === memberId.toString())) {
        chat.participants.push(memberId);
        await chat.save();
      }
    }
    return group.populate('members', 'username displayName profilePic');
  }
}

class RemoveGroupMemberAction extends BaseAction {
  async execute({ groupId, memberId }, { user }) {
    const group = await groupRepository.findById(groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.creator.toString() !== user._id.toString()) {
      throw new AppError('Only creator can remove members', 403);
    }
    group.members = group.members.filter((m) => m.toString() !== memberId.toString());
    await group.save();
    const chat = await chatRepository.findByGroup(groupId);
    if (chat) {
      chat.participants = chat.participants.filter((p) => p.toString() !== memberId.toString());
      await chat.save();
    }
    return group.populate('members', 'username displayName profilePic');
  }
}

class LeaveGroupAction extends BaseAction {
  async execute({ groupId }, { user }) {
    const group = await groupRepository.findById(groupId);
    if (!group) throw new AppError('Group not found', 404);
    group.members = group.members.filter((m) => m.toString() !== user._id.toString());
    await group.save();
    const chat = await chatRepository.findByGroup(groupId);
    if (chat) {
      chat.participants = chat.participants.filter((p) => p.toString() !== user._id.toString());
      await chat.save();
    }
    const dbUser = await userRepository.findById(user._id);
    dbUser.groups = dbUser.groups.filter((g) => g.toString() !== groupId.toString());
    await dbUser.save();
    return { success: true, message: 'Left group successfully' };
  }
}

class UpdateGroupAction extends BaseAction {
  async execute({ groupId, name, description }, { user }) {
    const group = await groupRepository.findById(groupId);
    if (!group) throw new AppError('Group not found', 404);
    if (group.creator.toString() !== user._id.toString()) {
      throw new AppError('Only creator can update group', 403);
    }
    if (name !== undefined) group.name = name;
    if (description !== undefined) group.description = description;
    await group.save();
    return group.populate('members', 'username displayName profilePic');
  }
}

module.exports = {
  markMessagesReadAction: new MarkMessagesReadAction(),
  addGroupMemberAction: new AddGroupMemberAction(),
  removeGroupMemberAction: new RemoveGroupMemberAction(),
  leaveGroupAction: new LeaveGroupAction(),
  updateGroupAction: new UpdateGroupAction(),
};
