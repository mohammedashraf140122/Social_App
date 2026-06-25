const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const postRepository = require('../repositories/post.repository');

class UpdatePostAction extends BaseAction {
  async execute({ postId, content, images }, { user }) {
    const post = await postRepository.findById(postId);
    if (!post) throw new AppError('Post not found', 404);
    if (post.author.toString() !== user._id.toString()) {
      throw new AppError('Not authorized to edit this post', 403);
    }
    if (content !== undefined) post.content = content;
    if (images !== undefined) post.images = images;
    await post.save();
    return postRepository.populateAuthor(post);
  }
}

module.exports = new UpdatePostAction();
