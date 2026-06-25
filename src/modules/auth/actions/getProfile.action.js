const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const { sanitizeUser } = require('../../../shared/utils/sanitize.util');
const userRepository = require('../repositories/user.repository');

class GetProfileAction extends BaseAction {
  async execute({ userId }) {
    const user = await userRepository.findProfile(userId);
    if (!user) throw new AppError('User not found', 404);
    return sanitizeUser(user);
  }
}

module.exports = new GetProfileAction();
