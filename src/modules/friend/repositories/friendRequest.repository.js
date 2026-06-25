const BaseRepository = require('../../../shared/base/BaseRepository');
const FriendRequest = require('../models/FriendRequest.model');

class FriendRequestRepository extends BaseRepository {
  constructor() {
    super(FriendRequest);
  }

  findBetweenUsers(userA, userB) {
    return this.model.findOne({
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA },
      ],
    });
  }

  findPendingByReceiver(receiverId) {
    return this.model
      .find({ receiver: receiverId, status: 'pending' })
      .populate('sender', 'username displayName profilePic');
  }

  populateUsers(request) {
    return request.populate('sender receiver', 'username displayName profilePic');
  }
}

module.exports = new FriendRequestRepository();
