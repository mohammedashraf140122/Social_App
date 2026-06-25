module.exports = {
  registerAction: require('./register.action'),
  loginAction: require('./login.action'),
  getProfileAction: require('./getProfile.action'),
  ...require('./profile.actions'),
  ...require('./email.actions'),
  ...require('./refresh.action'),
};
