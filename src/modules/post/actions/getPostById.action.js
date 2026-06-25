const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const postRepository = require('../repositories/post.repository');

class GetPostByIdAction extends BaseAction {
  async execute({ postId }) {
    const post = await postRepository.findByIdPopulated(postId);
    if (!post) throw new AppError('Post not found', 404);
    return post;
  }
}

module.exports = new GetPostByIdAction();
