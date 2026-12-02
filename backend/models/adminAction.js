const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AdminAction = sequelize.define(
    'AdminAction',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      adminId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'admin_id',
      },
      action: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      targetUserId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'target_user_id',
      },
      note: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'created_at',
      },
    },
    {
      tableName: 'admin_actions',
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: false,
      underscored: true,
    }
  );

  return AdminAction;
};
