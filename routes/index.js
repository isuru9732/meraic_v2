const express = require('express');
const userRoutes = require('./userRoutes');

const router = express.Router();

// Mount route modules
router.use('/users', userRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    name: 'Property Management User Service API',
    version: '1.0.0',
    endpoints: {
      users: '/users',
      health: '/health'
    },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
