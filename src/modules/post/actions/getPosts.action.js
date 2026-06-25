const BaseAction = require('../../../shared/base/BaseAction');
const postRepository = require('../repositories/post.repository');

class GetPostsAction extends BaseAction {
  async execute({ limit = 20 }) {
    return postRepository.findAllPaginated(limit);
  }
}

module.exports = new GetPostsAction();
