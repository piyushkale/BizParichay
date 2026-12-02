'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('statuses', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      image_url: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
      image_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      branded_image_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      branded_image_public_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      caption: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex('statuses', ['expires_at'], {
      name: 'idx_statuses_expires_at',
    });
    await queryInterface.addIndex('statuses', ['user_id', 'expires_at'], {
      name: 'idx_statuses_user_expires',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('statuses');
  },
};
