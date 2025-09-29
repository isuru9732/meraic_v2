'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash('Admin123!', 12);
    
    await queryInterface.bulkInsert({
      tableName: 'user',
      schema: 'user_schema'
    }, [
      {
        id: uuidv4(),
        email: 'admin@propertymanagement.com',
        password_hash: hashedPassword,
        first_name: 'System',
        last_name: 'Administrator',
        phone: '+1234567890',
        role: 'admin',
        status: 'active',
        email_verified: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        email: 'owner@propertymanagement.com',
        password_hash: hashedPassword,
        first_name: 'John',
        last_name: 'Owner',
        phone: '+1234567891',
        role: 'property_owner',
        status: 'active',
        email_verified: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: uuidv4(),
        email: 'tenant@propertymanagement.com',
        password_hash: hashedPassword,
        first_name: 'Jane',
        last_name: 'Tenant',
        phone: '+1234567892',
        role: 'tenant',
        status: 'active',
        email_verified: false,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete({
      tableName: 'user',
      schema: 'user_schema'
    }, null, {});
  }
};
