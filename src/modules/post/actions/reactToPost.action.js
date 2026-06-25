const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { toggleReaction } = require('../../../shared/utils/reactions.util');
const { sendNotificationAction } = require('../../notification/actions');
const postRepository = require('../repositories/post.repository');

class ReactToPostAction extends BaseAction {
  async execute({ postId, reactionType = 'like' }, { user }) {
    const post = await postRepository.findById(postId);
    if (!post) throw new AppError('Post not found', 404);

    const result = toggleReaction(post, user._id, reactionType);
    await post.save();
    const populated = await postRepository.populateAuthor(post);

    if (result.action === 'added' && post.author.toString() !== user._id.toString()) {
      sendNotificationAction.run({
        recipientId: post.author,
        senderId: user._id,
        type: 'like_post',
        title: 'New Reaction',
        body: `${user.displayName || user.username} reacted ${reactionType} to your post`,
        data: { postId, reactionType },
      }).catch(() => {});
    }

    return populated;
  }
}

module.exports = new ReactToPostAction();
