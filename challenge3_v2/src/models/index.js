const User = require('./user.model');
const UserAuth = require('./user_auth.model');

/**
 * Associations (Day 14 isolation)
 */
User.hasOne(UserAuth, {
  foreignKey: 'user_id',
  as: 'auth',
});
UserAuth.belongsTo(User, {
  foreignKey: 'user_id',
});

module.exports = {
  User,
  UserAuth,
};
