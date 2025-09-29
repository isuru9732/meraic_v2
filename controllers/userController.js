const userService = require('../services/userService');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');

class UserController {
  async register(req, res, next) {
    try {
      const result = await userService.register(req.body);
      logger.info(`New user registered: ${req.body.email}`);
      return ApiResponse.success(res, result, 'User registered successfully', 201);
    } catch (error) {
      logger.error('Registration error:', error);
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const deviceInfo = {
        userAgent: req.get('User-Agent'),
        ip: req.ip
      };
      
      const result = await userService.login(email, password, deviceInfo);
      logger.info(`User logged in: ${email}`);
      return ApiResponse.success(res, result, 'Login successful');
    } catch (error) {
      logger.warn(`Login failed for: ${req.body.email}`);
      return ApiResponse.unauthorized(res, error.message);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await userService.refreshAccessToken(refreshToken);
      return ApiResponse.success(res, result, 'Token refreshed successfully');
    } catch (error) {
      return ApiResponse.unauthorized(res, error.message);
    }
  }

  async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await userService.logout(refreshToken);
      logger.info(`User logged out: ${req.user.email}`);
      return ApiResponse.success(res, result, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  async logoutAllDevices(req, res, next) {
    try {
      const result = await userService.logoutAllDevices(req.user.id);
      logger.info(`User logged out from all devices: ${req.user.email}`);
      return ApiResponse.success(res, result, 'Logged out from all devices');
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const user = await userService.getUserProfile(req.user.id);
      return ApiResponse.success(res, { user }, 'Profile retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await userService.updateProfile(req.user.id, req.body);
      logger.info(`Profile updated for user: ${req.user.email}`);
      return ApiResponse.success(res, { user }, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await userService.changePassword(req.user.id, currentPassword, newPassword);
      logger.info(`Password changed for user: ${req.user.email}`);
      return ApiResponse.success(res, result, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await userService.forgotPassword(email);
      logger.info(`Password reset requested for: ${email}`);
      return ApiResponse.success(res, result, 'Password reset email sent');
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;
      const result = await userService.resetPassword(token, newPassword);
      logger.info('Password reset completed');
      return ApiResponse.success(res, result, 'Password reset successful');
    } catch (error) {
      next(error);
    }
  }

  async verifyEmail(req, res, next) {
    try {
      const result = await userService.verifyEmail(req.user.id);
      logger.info(`Email verified for user: ${req.user.email}`);
      return ApiResponse.success(res, result, 'Email verified successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUsersByRole(req, res, next) {
    try {
      const { role } = req.params;
      const users = await userService.getUsersByRole(role);
      return ApiResponse.success(res, { users }, `Users with role ${role} retrieved`);
    } catch (error) {
      next(error);
    }
  }

  async deactivateUser(req, res, next) {
    try {
      const { userId } = req.params;
      const result = await userService.deactivateUser(userId);
      logger.info(`User deactivated: ${userId} by admin: ${req.user.email}`);
      return ApiResponse.success(res, result, 'User deactivated successfully');
    } catch (error) {
      next(error);
    }
  }

  async getUserStats(req, res, next) {
    try {
      const stats = await userService.getUserStats();
      return ApiResponse.success(res, { stats }, 'User statistics retrieved');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
