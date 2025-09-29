// ============================================
// MIGRATION 2: CREATE USER TABLE (SINGULAR)
// database/migrations/20250101000002-create-user.js
// ============================================
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create user table
    await queryInterface.createTable(
      { tableName: 'user', schema: 'user_schema' },
      {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal('uuid_generate_v4()'),
          primaryKey: true
        },
        email: {
          type: Sequelize.STRING(255),
          allowNull: false,
          unique: true
        },
        password_hash: {
          type: Sequelize.STRING(255),
          allowNull: false
        },
        first_name: {
          type: Sequelize.STRING(100),
          allowNull: false
        },
        last_name: {
          type: Sequelize.STRING(100),
          allowNull: false
        },
        phone: {
          type: Sequelize.STRING(20)
        },
        role: {
          type: Sequelize.STRING(50),
          allowNull: false
        },
        status: {
          type: Sequelize.STRING(20),
          defaultValue: 'active'
        },
        email_verified: {
          type: Sequelize.BOOLEAN,
          defaultValue: false
        },
        profile_image_url: {
          type: Sequelize.TEXT
        },
        last_login: {
          type: Sequelize.DATE
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW
        }
      }
    );

    // Add constraints
    await queryInterface.sequelize.query(`
      ALTER TABLE user_schema.user 
      ADD CONSTRAINT user_role_check 
      CHECK (role IN ('property_owner', 'tenant', 'admin', 'maintenance'))
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE user_schema.user 
      ADD CONSTRAINT user_status_check 
      CHECK (status IN ('active', 'inactive', 'suspended'))
    `);

    // Add indexes
    await queryInterface.addIndex(
      { tableName: 'user', schema: 'user_schema' },
      ['email'],
      {
        name: 'idx_user_email',
        unique: true
      }
    );

    await queryInterface.addIndex(
      { tableName: 'user', schema: 'user_schema' },
      ['role'],
      { name: 'idx_user_role' }
    );

    await queryInterface.addIndex(
      { tableName: 'user', schema: 'user_schema' },
      ['status'],
      { name: 'idx_user_status' }
    );

    await queryInterface.addIndex(
      { tableName: 'user', schema: 'user_schema' },
      ['created_at'],
      { name: 'idx_user_created_at' }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable({
      tableName: 'user',
      schema: 'user_schema'
    });
  }
};

