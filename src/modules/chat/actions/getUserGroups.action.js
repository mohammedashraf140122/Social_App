const BaseAction = require('../../../shared/base/BaseAction');
const { groupRepository } = require('../repositories/chat.repository');

class GetUserGroupsAction extends BaseAction {
  async execute(_input, { user }) {
    return groupRepository.findByMember(user._id);
  }
}

module.exports = new GetUserGroupsAction();
