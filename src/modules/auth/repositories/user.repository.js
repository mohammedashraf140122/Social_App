const BaseRepository = require('../../../shared/base/BaseRepository');
const User = require('../models/User.model');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findByEmailOrUsername(email, username) {
    return this.model.findOne({ $or: [{ email }, { username }] });
  }

  findProfile(userId) {
    return this.model
      .findById(userId)
      .populate('friends', 'username displayName profilePic')
      .populate('groups', 'name description avatar');
  }

  addFriend(userId, friendId) {
    return this.model.findByIdAndUpdate(userId, { $addToSet: { friends: friendId } }, { new: true });
  }

  addToGroups(userIds, groupId) {
    return this.model.updateMany({ _id: { $in: userIds } }, { $addToSet: { groups: groupId } });
  }
}

module.exports = new UserRepository();
