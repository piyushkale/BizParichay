'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admin_actions', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      admin_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      action: {
        type: Sequelize.STRING(64),
        allowNull: false,
      },
      target_user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      note: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('admin_actions', ['admin_id'], {
      name: 'idx_admin_actions_admin_id',
    });
    await queryInterface.addIndex('admin_actions', ['target_user_id'], {
      name: 'idx_admin_actions_target_user_id',
    });
    await queryInterface.addIndex('admin_actions', ['created_at'], {
      name: 'idx_admin_actions_created_at',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('admin_actions');
  },
};
