const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Status = sequelize.define(
    'Status',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: 'user_id',
      },
      imageUrl: {
        type: DataTypes.STRING(500),
        allowNull: false,
        field: 'image_url',
      },
      imagePublicId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'image_public_id',
      },
      brandedImageUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'branded_image_url',
      },
      brandedImagePublicId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'branded_image_public_id',
      },
      caption: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: 'created_at',
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'expires_at',
      },
    },
    {
      tableName: 'statuses',
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: false,
      underscored: true,
    }
  );

  return Status;
};
