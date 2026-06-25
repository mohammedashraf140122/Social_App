const BaseRepository = require('../../../shared/base/BaseRepository');
const Comment = require('../models/Comment.model');

class CommentRepository extends BaseRepository {
  constructor() {
    super(Comment);
  }

  findByPost(postId) {
    return this.model
      .find({ post: postId })
      .populate('author', 'username displayName profilePic')
      .populate('reactions.user', 'username displayName')
      .populate('likes', 'username')
      .sort({ createdAt: 1 });
  }

  populateAuthor(comment) {
    return comment.populate('author', 'username displayName profilePic');
  }
}

module.exports = new CommentRepository();
