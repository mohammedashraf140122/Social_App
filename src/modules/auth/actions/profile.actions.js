const BaseAction = require('../../../shared/base/BaseAction');
const AppError = require('../../../shared/errors/AppError');
const userRepository = require('../repositories/user.repository');

class SaveFcmTokenAction extends BaseAction {
  async execute({ token }, { user }) {
    if (!token) throw new AppError('FCM token is required');
    const dbUser = await userRepository.findById(user._id);
    if (!dbUser.fcmTokens.includes(token)) {
      dbUser.fcmTokens.push(token);
      await dbUser.save();
    }
    return { success: true, message: 'FCM token saved' };
  }
}

class UpdateProfileAction extends BaseAction {
  async execute({ displayName, bio }, { user }) {
    const dbUser = await userRepository.findById(user._id);
    if (displayName !== undefined) dbUser.displayName = displayName;
    if (bio !== undefined) dbUser.bio = bio;
    await dbUser.save();
    const obj = dbUser.toObject();
    delete obj.password;
    return obj;
  }
}

class SearchUsersAction extends BaseAction {
  async execute({ query, limit = 20 }) {
    const regex = new RegExp(query, 'i');
    return userRepository.model
      .find({
        $or: [{ username: regex }, { displayName: regex }, { email: regex }],
      })
      .select('username displayName profilePic bio')
      .limit(limit);
  }
}

module.exports = {
  saveFcmTokenAction: new SaveFcmTokenAction(),
  updateProfileAction: new UpdateProfileAction(),
  searchUsersAction: new SearchUsersAction(),
};
