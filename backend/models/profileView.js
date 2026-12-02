const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProfileView = sequelize.define(
    'ProfileView',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'user_id',
      },
      viewedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'viewed_at',
      },
    },
    {
      tableName: 'profile_views',
      timestamps: false,
      underscored: true,
    }
  );

  return ProfileView;
};
