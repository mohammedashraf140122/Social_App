const BaseAction = require('../../../shared/base/BaseAction');
const userRepository = require('../../auth/repositories/user.repository');
const { isUserOnline } = require('../../../shared/services/presence.service');

class GetFriendsAction extends BaseAction {
  async execute(_input, { user }) {
    const dbUser = await userRepository.findById(user._id);
    await dbUser.populate('friends', 'username displayName profilePic bio lastSeen');
    return dbUser.friends.map((friend) => ({
      ...friend.toObject(),
      isOnline: isUserOnline(friend._id.toString()),
    }));
  }
}

class GetBlockedUsersAction extends BaseAction {
  async execute(_input, { user }) {
    const dbUser = await userRepository.findById(user._id);
    await dbUser.populate('blockedUsers', 'username displayName profilePic');
    return dbUser.blockedUsers;
  }
}

module.exports = {
  getFriendsAction: new GetFriendsAction(),
  getBlockedUsersAction: new GetBlockedUsersAction(),
};
