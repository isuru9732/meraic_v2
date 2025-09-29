// ============================================
// MIGRATION 4: CREATE PASSWORD_RESET_TOKEN TABLE (SINGULAR)
// database/migrations/20250101000004-create-password-reset-token.js
// ============================================
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create password_reset_token table
    await queryInterface.createTable(
      { tableName: 'password_reset_token', schema: 'user_schema' },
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
        used: {
          type: Sequelize.BOOLEAN,
          defaultValue: false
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
      ALTER TABLE user_schema.password_reset_token
      ADD CONSTRAINT fk_password_reset_token_user_id
      FOREIGN KEY (user_id)
      REFERENCES user_schema.user(id)
      ON DELETE CASCADE
      ON UPDATE CASCADE
    `);

    // Add indexes
    await queryInterface.addIndex(
      { tableName: 'password_reset_token', schema: 'user_schema' },
      ['user_id'],
      { name: 'idx_password_reset_token_user_id' }
    );

    await queryInterface.addIndex(
      { tableName: 'password_reset_token', schema: 'user_schema' },
      ['token_hash'],
      { name: 'idx_password_reset_token_token_hash' }
    );

    await queryInterface.addIndex(
      { tableName: 'password_reset_token', schema: 'user_schema' },
      ['expires_at'],
      { name: 'idx_password_reset_token_expires_at' }
    );

    await queryInterface.addIndex(
      { tableName: 'password_reset_token', schema: 'user_schema' },
      ['used'],
      { name: 'idx_password_reset_token_used' }
    );

    // Composite index for common queries (find valid tokens)
    await queryInterface.addIndex(
      { tableName: 'password_reset_token', schema: 'user_schema' },
      ['user_id', 'used', 'expires_at'],
      { name: 'idx_password_reset_token_lookup' }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable({
      tableName: 'password_reset_token',
      schema: 'user_schema'
    });
  }
};