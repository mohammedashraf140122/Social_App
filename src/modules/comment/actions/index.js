const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { toggleReaction } = require('../../../shared/utils/reactions.util');
const { sendNotificationAction } = require('../../notification/actions');
const commentRepository = require('../repositories/comment.repository');
const postRepository = require('../../post/repositories/post.repository');

class ReactToCommentAction extends BaseAction {
  async execute({ commentId, reactionType = 'like' }, { user }) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw new AppError('Comment not found', 404);
    const result = toggleReaction(comment, user._id, reactionType);
    await comment.save();
    return commentRepository.populateAuthor(comment);
  }
}

class UpdateCommentAction extends BaseAction {
  async execute({ commentId, content }, { user }) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw new AppError('Comment not found', 404);
    if (comment.author.toString() !== user._id.toString()) {
      throw new AppError('Not authorized', 403);
    }
    comment.content = content;
    await comment.save();
    return commentRepository.populateAuthor(comment);
  }
}

class AddCommentAction extends BaseAction {
  async execute({ postId, content }, { user }) {
    const post = await postRepository.findById(postId);
    if (!post) throw new AppError('Post not found', 404);
    const comment = await commentRepository.create({ post: postId, author: user._id, content });
    const populated = await commentRepository.populateAuthor(comment);

    if (post.author.toString() !== user._id.toString()) {
      sendNotificationAction.run({
        recipientId: post.author,
        senderId: user._id,
        type: 'comment',
        title: 'New Comment',
        body: `${user.displayName || user.username} commented on your post`,
        data: { postId, commentId: comment._id.toString() },
      }).catch(() => {});
    }
    return populated;
  }
}

class AddReplyAction extends BaseAction {
  async execute({ postId, content, parentCommentId }, { user }) {
    const parent = await commentRepository.findById(parentCommentId);
    if (!parent) throw new AppError('Parent comment not found', 404);
    const reply = await commentRepository.create({
      post: postId,
      author: user._id,
      content,
      parentComment: parentCommentId,
    });
    const populated = await commentRepository.populateAuthor(reply);

    if (parent.author.toString() !== user._id.toString()) {
      sendNotificationAction.run({
        recipientId: parent.author,
        senderId: user._id,
        type: 'reply',
        title: 'New Reply',
        body: `${user.displayName || user.username} replied to your comment`,
        data: { postId, commentId: reply._id.toString() },
      }).catch(() => {});
    }
    return populated;
  }
}

class GetCommentsAction extends BaseAction {
  async execute({ postId }) {
    return commentRepository.findByPost(postId);
  }
}

class LikeCommentAction extends BaseAction {
  async execute({ commentId }, { user }) {
    return new ReactToCommentAction().execute({ commentId, reactionType: 'like' }, { user });
  }
}

class DeleteCommentAction extends BaseAction {
  async execute({ commentId }, { user }) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw new AppError('Comment not found', 404);
    if (comment.author.toString() !== user._id.toString()) {
      throw new AppError('Not authorized', 403);
    }
    await comment.deleteOne();
    return { success: true, message: 'Comment deleted' };
  }
}

module.exports = {
  addCommentAction: new AddCommentAction(),
  addReplyAction: new AddReplyAction(),
  getCommentsAction: new GetCommentsAction(),
  likeCommentAction: new LikeCommentAction(),
  reactToCommentAction: new ReactToCommentAction(),
  updateCommentAction: new UpdateCommentAction(),
  deleteCommentAction: new DeleteCommentAction(),
};
