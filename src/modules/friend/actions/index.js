const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const friendRequestRepository = require('../repositories/friendRequest.repository');
const userRepository = require('../../auth/repositories/user.repository');
const { sendNotificationAction } = require('../../notification/actions');

class SendFriendRequestAction extends BaseAction {
  async execute({ receiverId }, { user }) {
    if (user._id.toString() === receiverId.toString()) {
      throw new AppError('Cannot send friend request to yourself');
    }
    const receiver = await userRepository.findById(receiverId);
    if (!receiver) throw new AppError('User not found', 404);
    if (user.blockedUsers?.some((id) => id.toString() === receiverId.toString())) {
      throw new AppError('Cannot send request to blocked user');
    }
    const existing = await friendRequestRepository.findBetweenUsers(user._id, receiverId);
    if (existing) {
      if (existing.status === 'pending') throw new AppError('Request already pending');
      if (existing.status === 'accepted') throw new AppError('Already friends');
    }
    const request = await friendRequestRepository.create({ sender: user._id, receiver: receiverId });
    await sendNotificationAction.run({
      recipientId: receiverId,
      senderId: user._id,
      type: 'friend_request',
      title: 'Friend Request',
      body: `${user.displayName || user.username} sent you a friend request`,
      data: { requestId: request._id.toString() },
    });
    return friendRequestRepository.populateUsers(request);
  }
}

class AcceptFriendRequestAction extends BaseAction {
  async execute({ requestId }, { user }) {
    const request = await friendRequestRepository.findById(requestId);
    if (!request) throw new AppError('Request not found', 404);
    if (request.receiver.toString() !== user._id.toString()) throw new AppError('Not authorized', 403);
    if (request.status !== 'pending') throw new AppError('Request already processed');
    request.status = 'accepted';
    await request.save();
    await userRepository.addFriend(request.sender, request.receiver);
    await userRepository.addFriend(request.receiver, request.sender);
    await sendNotificationAction.run({
      recipientId: request.sender,
      senderId: user._id,
      type: 'friend_accept',
      title: 'Friend Request Accepted',
      body: `${user.displayName || user.username} accepted your friend request`,
      data: { requestId: request._id.toString() },
    });
    return friendRequestRepository.populateUsers(request);
  }
}

class DeclineFriendRequestAction extends BaseAction {
  async execute({ requestId }, { user }) {
    const request = await friendRequestRepository.findById(requestId);
    if (!request) throw new AppError('Request not found', 404);
    if (request.receiver.toString() !== user._id.toString()) throw new AppError('Not authorized', 403);
    request.status = 'declined';
    await request.save();
    return request;
  }
}

class BlockUserAction extends BaseAction {
  async execute({ targetId }, { user }) {
    if (user._id.toString() === targetId.toString()) throw new AppError('Cannot block yourself');
    const dbUser = await userRepository.findById(user._id);
    if (!dbUser.blockedUsers.some((id) => id.toString() === targetId.toString())) {
      dbUser.blockedUsers.push(targetId);
    }
    dbUser.friends = dbUser.friends.filter((f) => f.toString() !== targetId.toString());
    await dbUser.save();
    await friendRequestRepository.deleteMany({
      $or: [
        { sender: user._id, receiver: targetId },
        { sender: targetId, receiver: user._id },
      ],
    });
    return dbUser.populate('blockedUsers', 'username displayName');
  }
}

class GetPendingRequestsAction extends BaseAction {
  async execute(_input, { user }) {
    return friendRequestRepository.findPendingByReceiver(user._id);
  }
}

class UnfriendAction extends BaseAction {
  async execute({ friendId }, { user }) {
    const dbUser = await userRepository.findById(user._id);
    dbUser.friends = dbUser.friends.filter((f) => f.toString() !== friendId.toString());
    await dbUser.save();
    const friend = await userRepository.findById(friendId);
    if (friend) {
      friend.friends = friend.friends.filter((f) => f.toString() !== user._id.toString());
      await friend.save();
    }
    await friendRequestRepository.deleteMany({
      $or: [
        { sender: user._id, receiver: friendId },
        { sender: friendId, receiver: user._id },
      ],
    });
    return { success: true, message: 'Unfriended successfully' };
  }
}

class UnblockUserAction extends BaseAction {
  async execute({ targetId }, { user }) {
    const dbUser = await userRepository.findById(user._id);
    dbUser.blockedUsers = dbUser.blockedUsers.filter((id) => id.toString() !== targetId.toString());
    await dbUser.save();
    return dbUser.populate('blockedUsers', 'username displayName');
  }
}

module.exports = {
  sendFriendRequestAction: new SendFriendRequestAction(),
  acceptFriendRequestAction: new AcceptFriendRequestAction(),
  declineFriendRequestAction: new DeclineFriendRequestAction(),
  blockUserAction: new BlockUserAction(),
  unfriendAction: new UnfriendAction(),
  unblockUserAction: new UnblockUserAction(),
  getPendingRequestsAction: new GetPendingRequestsAction(),
  ...require('./getFriends.action'),
};
