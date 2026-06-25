const BaseRepository = require('../../../shared/base/BaseRepository');
const Post = require('../models/Post.model');

class PostRepository extends BaseRepository {
  constructor() {
    super(Post);
  }

  findByIdPopulated(postId) {
    return this.model
      .findById(postId)
      .populate('author', 'username displayName profilePic')
      .populate('reactions.user', 'username displayName');
  }

  findAllPaginated(limit = 20) {
    return this.model
      .find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('author', 'username displayName profilePic')
      .populate('reactions.user', 'username displayName')
      .populate('likes', 'username displayName');
  }

  findFriendsFeed(userId, friendIds, limit = 20) {
    const authors = [userId, ...friendIds];
    return this.model
      .find({ author: { $in: authors } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('author', 'username displayName profilePic')
      .populate('reactions.user', 'username displayName');
  }

  populateAuthor(post) {
    return post.populate([
      { path: 'author', select: 'username displayName profilePic' },
      { path: 'reactions.user', select: 'username displayName' },
    ]);
  }
}

module.exports = new PostRepository();
