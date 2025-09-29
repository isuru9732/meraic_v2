// ============================================
// MIGRATION 1: CREATE SCHEMA AND EXTENSION
// database/migrations/20250101000001-create-schema.js
// ============================================
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create UUID extension
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    
    // Create schema
    await queryInterface.createSchema('user_schema');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropSchema('user_schema', { cascade: true });
    await queryInterface.sequelize.query('DROP EXTENSION IF EXISTS "uuid-ossp";');
  }
};