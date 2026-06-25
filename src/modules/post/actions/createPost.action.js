const BaseAction = require('../../../shared/base/BaseAction');
const postRepository = require('../repositories/post.repository');

class CreatePostAction extends BaseAction {
  async execute({ content, images }, { user }) {
    const post = await postRepository.create({ author: user._id, content, images: images || [] });
    return postRepository.populateAuthor(post);
  }
}

module.exports = new CreatePostAction();
