const { Sequelize } = require('sequelize');
const env = require('../config/env');
const allConfigs = require('../config/database');

const dbConfig = allConfigs[env.nodeEnv] || allConfigs.development;

let sequelize;
if (dbConfig.use_env_variable && process.env[dbConfig.use_env_variable]) {
  sequelize = new Sequelize(process.env[dbConfig.use_env_variable], dbConfig);
} else {
  sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    dbConfig
  );
}

const User = require('./user')(sequelize);
const Service = require('./service')(sequelize);
const Status = require('./status')(sequelize);
const AdminAction = require('./adminAction')(sequelize);
const ProfileView = require('./profileView')(sequelize);

// Associations
User.hasMany(Service, {
  foreignKey: 'user_id',
  as: 'services',
  onDelete: 'CASCADE',
  hooks: true,
});
Service.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(Status, {
  foreignKey: 'user_id',
  as: 'statuses',
  onDelete: 'CASCADE',
  hooks: true,
});
Status.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(AdminAction, {
  foreignKey: 'admin_id',
  as: 'performedActions',
  onDelete: 'SET NULL',
});
User.hasMany(AdminAction, {
  foreignKey: 'target_user_id',
  as: 'moderationActions',
  onDelete: 'SET NULL',
});
AdminAction.belongsTo(User, {
  foreignKey: 'admin_id',
  as: 'admin',
});
AdminAction.belongsTo(User, {
  foreignKey: 'target_user_id',
  as: 'targetUser',
});

User.hasMany(ProfileView, {
  foreignKey: 'user_id',
  as: 'profileViews',
  onDelete: 'CASCADE',
});
ProfileView.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  Service,
  Status,
  AdminAction,
  ProfileView,
};
