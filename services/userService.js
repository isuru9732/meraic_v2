const userRepository = require('../repositories/userRepository');
const jwtService = require('./jwtService');
const emailService = require('./emailService');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../config/config');
const logger = require('../utils/logger');

class UserService {
  async register(userData) {
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const user = await userRepository.create({
      ...userData,
      passwordHash: userData.password
    });

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(user.email, user.getFullName());
    } catch (error) {
      logger.warn('Failed to send welcome email:', error.message);
    }

    return {
      user,
      message: 'User registered successfully'
    };
  }

  async login(email, password, deviceInfo = {}) {
    const user = await userRepository.findByEmail(email);
    if (!user || user.status !== 'active') {
      throw new Error('Invalid credentials or account inactive');
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await userRepository.updateLastLogin(user.id);

    // Generate tokens
    const accessToken = jwtService.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const refreshToken = jwtService.generateRefreshToken();
    const refreshTokenHash = await jwtService.hashRefreshToken(refreshToken);
    const expiresAt = jwtService.getTokenExpiration(7);

    await userRepository.saveRefreshToken(user.id, refreshTokenHash, expiresAt, deviceInfo);

    return {
      user,
      tokens: {
        accessToken,
        refreshToken
      }
    };
  }

  async refreshAccessToken(refreshToken) {
    const refreshTokenHash = await jwtService.hashRefreshToken(refreshToken);
    const tokenRecord = await userRepository.findRefreshToken(refreshTokenHash);
    
    if (!tokenRecord || tokenRecord.revoked) {
      throw new Error('Invalid refresh token');
    }

    if (new Date() > tokenRecord.expiresAt) {
      await userRepository.revokeRefreshToken(refreshTokenHash);
      throw new Error('Refresh token expired');
    }

    const accessToken = jwtService.generateAccessToken({
      userId: tokenRecord.user.id,
      email: tokenRecord.user.email,
      role: tokenRecord.user.role
    });

    return { accessToken };
  }

  async logout(refreshToken) {
    if (refreshToken) {
      const refreshTokenHash = await jwtService.hashRefreshToken(refreshToken);
      await userRepository.revokeRefreshToken(refreshTokenHash);
    }
    return { message: 'Logged out successfully' };
  }

  async logoutAllDevices(userId) {
    await userRepository.revokeAllUserTokens(userId);
    return { message: 'Logged out from all devices' };
  }

  async getUserProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateProfile(userId, updateData) {
    const user = await userRepository.update(userId, updateData);
    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isValidPassword = await user.validatePassword(currentPassword);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    await userRepository.update(userId, { passwordHash: newPassword });
    
    // Revoke all refresh tokens for security
    await userRepository.revokeAllUserTokens(userId);

    return { message: 'Password changed successfully' };
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists for security
      return { message: 'If the email exists, a password reset link has been sent' };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = await bcrypt.hash(resetToken, 10);
    const expiresAt = new Date(Date.now() + config.password.resetExpiry);

    await userRepository.savePasswordResetToken(user.id, resetTokenHash, expiresAt);

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, resetToken, user.getFullName());
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }

    return { message: 'Password reset email sent' };
  }

  async resetPassword(token, newPassword) {
    const resetRecord = await userRepository.findPasswordResetToken(token);
    if (!resetRecord || resetRecord.used) {
      throw new Error('Invalid or expired reset token');
    }

    if (new Date() > resetRecord.expiresAt) {
      throw new Error('Reset token expired');
    }

    // Update password and mark token as used
    await userRepository.update(resetRecord.userId, { passwordHash: newPassword });
    await userRepository.markPasswordResetTokenUsed(resetRecord.id);

    // Revoke all refresh tokens for security
    await userRepository.revokeAllUserTokens(resetRecord.userId);

    return { message: 'Password reset successful' };
  }

  async verifyEmail(userId) {
    await userRepository.update(userId, { emailVerified: true });
    return { message: 'Email verified successfully' };
  }

  async getUsersByRole(role) {
    return await userRepository.findByRole(role);
  }

  async deactivateUser(userId) {
    await userRepository.update(userId, { status: 'inactive' });
    await userRepository.revokeAllUserTokens(userId);
    return { message: 'User deactivated successfully' };
  }

  async getUserStats() {
    const stats = await userRepository.getUserStats();
    return stats;
  }

  // Cleanup expired tokens (should be run periodically)
  async cleanupExpiredTokens() {
    await userRepository.cleanupExpiredTokens();
    await userRepository.cleanupExpiredPasswordResetTokens();
    logger.info('Expired tokens cleaned up');
  }
}

module.exports = new UserService();
