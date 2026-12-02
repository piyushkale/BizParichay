const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'password_hash',
      },
      emailVerifiedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'email_verified_at',
      },
      emailVerificationTokenHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'email_verification_token_hash',
      },
      emailVerificationExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'email_verification_expires_at',
      },
      passwordResetTokenHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'password_reset_token_hash',
      },
      passwordResetExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'password_reset_expires_at',
      },
      role: {
        type: DataTypes.ENUM('worker', 'admin'),
        allowNull: false,
        defaultValue: 'worker',
      },
      status: {
        type: DataTypes.ENUM('active', 'suspended'),
        allowNull: false,
        defaultValue: 'active',
      },
      suspendedReason: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'suspended_reason',
      },
      suspendedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'suspended_at',
      },
      slug: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true,
      },
      trade: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      mobile: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      whatsapp: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      publicEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'public_email',
      },
      city: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      tagline: {
        type: DataTypes.STRING(160),
        allowNull: true,
      },
      about: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      address: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      workingHours: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'working_hours',
      },
      profilePhotoUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'profile_photo_url',
      },
      profilePhotoPublicId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: 'profile_photo_public_id',
      },
      plan: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: 'free',
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'last_login_at',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'updated_at',
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      underscored: true,
    }
  );

  return User;
};
