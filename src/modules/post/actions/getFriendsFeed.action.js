const BaseAction = require('../../../shared/base/BaseAction');
const postRepository = require('../repositories/post.repository');
const userRepository = require('../../auth/repositories/user.repository');

class GetFriendsFeedAction extends BaseAction {
  async execute({ limit = 20 }, { user }) {
    const dbUser = await userRepository.findById(user._id);
    const friendIds = (dbUser.friends || []).map((id) => id.toString());
    return postRepository.findFriendsFeed(user._id, friendIds, limit);
  }
}

module.exports = new GetFriendsFeedAction();
