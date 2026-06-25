const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const postRepository = require('../repositories/post.repository');

class DeletePostAction extends BaseAction {
  async execute({ postId }, { user }) {
    const post = await postRepository.findById(postId);
    if (!post) throw new AppError('Post not found', 404);
    if (post.author.toString() !== user._id.toString()) {
      throw new AppError('Not authorized to delete this post', 403);
    }
    await post.deleteOne();
    return { success: true, message: 'Post deleted' };
  }
}

module.exports = new DeletePostAction();
