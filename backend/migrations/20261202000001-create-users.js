'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      password_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      email_verified_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      email_verification_token_hash: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      email_verification_expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      password_reset_token_hash: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      password_reset_expires_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      role: {
        type: Sequelize.ENUM('worker', 'admin'),
        allowNull: false,
        defaultValue: 'worker',
      },
      status: {
        type: Sequelize.ENUM('active', 'suspended'),
        allowNull: false,
        defaultValue: 'active',
      },
      suspended_reason: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      suspended_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      slug: {
        type: Sequelize.STRING(40),
        allowNull: false,
        unique: true,
      },
      trade: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      mobile: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },
      whatsapp: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },
      public_email: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      city: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      tagline: {
        type: Sequelize.STRING(160),
        allowNull: true,
      },
      about: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      address: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      working_hours: {
        type: Sequelize.JSON,
        allowNull: true,
      },
      profile_photo_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      profile_photo_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      plan: {
        type: Sequelize.STRING(32),
        allowNull: false,
        defaultValue: 'free',
      },
      last_login_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('users', ['slug'], {
      name: 'idx_users_slug',
      unique: true,
    });
    await queryInterface.addIndex('users', ['email'], {
      name: 'idx_users_email',
      unique: true,
    });
    await queryInterface.addIndex('users', ['status'], {
      name: 'idx_users_status',
    });
    await queryInterface.addIndex('users', ['role'], {
      name: 'idx_users_role',
    });
    await queryInterface.addIndex('users', ['created_at'], {
      name: 'idx_users_created_at',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
