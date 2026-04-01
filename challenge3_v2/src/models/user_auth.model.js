const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserAuth = sequelize.define('UserAuth', {
  user_id: {
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  provider: {
    type: DataTypes.STRING(50),
    defaultValue: 'local',
  },
}, {
  tableName: 'user_auth',
  timestamps: true,
  underscored: true,
});

module.exports = UserAuth;
