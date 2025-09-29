// ============================================
// MIGRATION 3: CREATE REFRESH_TOKEN TABLE (SINGULAR)
// database/migrations/20250101000003-create-refresh-token.js
// ============================================
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create refresh_token table
    await queryInterface.createTable(
      { tableName: 'refresh_token', schema: 'user_schema' },
      {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal('uuid_generate_v4()'),
          primaryKey: true
        },
        user_id: {
          type: Sequelize.UUID,
          allowNull: false
        },
        token_hash: {
          type: Sequelize.STRING(255),
          allowNull: false
        },
        expires_at: {
          type: Sequelize.DATE,
          allowNull: false
        },
        revoked: {
          type: Sequelize.BOOLEAN,
          defaultValue: false
        },
        device_info: {
          type: Sequelize.JSONB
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

    // Add foreign key constraint
    await queryInterface.sequelize.query(`
      ALTER TABLE user_schema.refresh_token
      ADD CONSTRAINT fk_refresh_token_user_id
      FOREIGN KEY (user_id)
      REFERENCES user_schema.user(id)
      ON DELETE CASCADE
      ON UPDATE CASCADE
    `);

    // Add indexes
    await queryInterface.addIndex(
      { tableName: 'refresh_token', schema: 'user_schema' },
      ['user_id'],
      { name: 'idx_refresh_token_user_id' }
    );

    await queryInterface.addIndex(
      { tableName: 'refresh_token', schema: 'user_schema' },
      ['token_hash'],
      { name: 'idx_refresh_token_token_hash' }
    );

    await queryInterface.addIndex(
      { tableName: 'refresh_token', schema: 'user_schema' },
      ['expires_at'],
      { name: 'idx_refresh_token_expires_at' }
    );

    await queryInterface.addIndex(
      { tableName: 'refresh_token', schema: 'user_schema' },
      ['revoked'],
      { name: 'idx_refresh_token_revoked' }
    );

    // Composite index for common queries
    await queryInterface.addIndex(
      { tableName: 'refresh_token', schema: 'user_schema' },
      ['user_id', 'revoked'],
      { name: 'idx_refresh_token_user_revoked' }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable({
      tableName: 'refresh_token',
      schema: 'user_schema'
    });
  }
};