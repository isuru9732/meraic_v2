const { sequelize } = require('../config/database');

// Setup test database
beforeAll(async () => {
  await sequelize.authenticate();
});

afterAll(async () => {
  await sequelize.close();
});

// Clear database between tests
beforeEach(async () => {
  // Implement database cleanup if needed
});
