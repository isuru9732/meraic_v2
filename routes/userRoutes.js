const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter');
const validation = require('../middleware/validation');
const userValidators = require('../validators/userValidator');

const router = express.Router();

// Public routes with rate limiting
router.post('/register', 
  validation(userValidators.register),
  userController.register
);

router.post('/login', 
  rateLimiter.auth,
  validation(userValidators.login),
  userController.login
);

router.post('/refresh-token', 
  validation(userValidators.refreshToken),
  userController.refreshToken
);

router.post('/forgot-password',
  validation(userValidators.forgotPassword),
  userController.forgotPassword
);

router.post('/reset-password',
  validation(userValidators.resetPassword),
  userController.resetPassword
);

// Protected routes
router.post('/logout', 
  authenticate, 
  userController.logout
);

router.post('/logout-all', 
  authenticate, 
  userController.logoutAllDevices
);

router.get('/profile', 
  authenticate, 
  userController.getProfile
);

router.put('/profile', 
  authenticate,
  validation(userValidators.updateProfile),
  userController.updateProfile
);

router.post('/change-password', 
  authenticate,
  validation(userValidators.changePassword),
  userController.changePassword
);

router.post('/verify-email',
  authenticate,
  userController.verifyEmail
);

// Admin routes
router.get('/role/:role', 
  authenticate, 
  authorize(['admin']), 
  userController.getUsersByRole
);

router.put('/:userId/deactivate', 
  authenticate, 
  authorize(['admin']), 
  userController.deactivateUser
);

router.get('/stats',
  authenticate,
  authorize(['admin']),
  userController.getUserStats
);

module.exports = router;
