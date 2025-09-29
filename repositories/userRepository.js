const { User, RefreshToken, PasswordResetToken } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

class UserRepository {
  async findByEmail(email) {
    return await User.findOne({ 
      where: { email: email.toLowerCase() }
    });
  }

  async findById(id) {
    return await User.findByPk(id);
  }

  async create(userData) {
    userData.email = userData.email.toLowerCase();
    return await User.create(userData);
  }

  async update(id, userData) {
    const [updatedRows] = await User.update(userData, { 
      where: { id },
      returning: true 
    });
    
    if (updatedRows === 0) {
      throw new Error('User not found');
    }
    
    return await this.findById(id);
  }

  async updateLastLogin(userId) {
    await User.update(
      { lastLogin: new Date() },
      { where: { id: userId } }
    );
  }

  async findByRole(role) {
    return await User.findAll({ 
      where: { role },
      order: [['createdAt', 'DESC']]
    });
  }

  async findActiveUsers() {
    return await User.findAll({ 
      where: { status: 'active' },
      order: [['createdAt', 'DESC']]
    });
  }

  // Refresh Token methods
  async saveRefreshToken(userId, tokenHash, expiresAt, deviceInfo = {}) {
    return await RefreshToken.create({
      userId,
      tokenHash,
      expiresAt,
      deviceInfo
    });
  }

  async findRefreshToken(tokenHash) {
    return await RefreshToken.findOne({
      where: { 
        tokenHash,
        revoked: false,
        expiresAt: { [Op.gt]: new Date() }
      },
      include: [{ 
        model: User,
        as: 'user'
      }]
    });
  }

  async revokeRefreshToken(tokenHash) {
    await RefreshToken.update(
      { revoked: true },
      { where: { tokenHash } }
    );
  }

  async revokeAllUserTokens(userId) {
    await RefreshToken.update(
      { revoked: true },
      { where: { userId } }
    );
  }

  async cleanupExpiredTokens() {
    await RefreshToken.destroy({
      where: {
        [Op.or]: [
          { expiresAt: { [Op.lt]: new Date() } },
          { revoked: true }
        ]
      }
    });
  }

  // Password Reset Token methods
  async savePasswordResetToken(userId, tokenHash, expiresAt) {
    // Invalidate any existing reset tokens for this user
    await PasswordResetToken.update(
      { used: true },
      { where: { userId, used: false } }
    );

    return await PasswordResetToken.create({
      userId,
      tokenHash,
      expiresAt
    });
  }

  async findPasswordResetToken(token) {
    const tokenHash = await bcrypt.hash(token, 10);
    
    // Find by comparing hashed tokens
    const resetTokens = await PasswordResetToken.findAll({
      where: { 
        used: false,
        expiresAt: { [Op.gt]: new Date() }
      }
    });

    for (const resetToken of resetTokens) {
      const isValid = await bcrypt.compare(token, resetToken.tokenHash);
      if (isValid) {
        return resetToken;
      }
    }

    return null;
  }

  async markPasswordResetTokenUsed(tokenId) {
    await PasswordResetToken.update(
      { used: true },
      { where: { id: tokenId } }
    );
  }

  async cleanupExpiredPasswordResetTokens() {
    await PasswordResetToken.destroy({
      where: {
        [Op.or]: [
          { expiresAt: { [Op.lt]: new Date() } },
          { used: true }
        ]
      }
    });
  }

  // Statistics methods
  async getUserStats() {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { status: 'active' } });
    const usersByRole = await User.findAll({
      attributes: ['role', [User.sequelize.fn('COUNT', User.sequelize.col('role')), 'count']],
      group: ['role']
    });

    const verifiedUsers = await User.count({ where: { emailVerified: true } });
    
    const recentRegistrations = await User.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }
    });

    return {
      totalUsers,
      activeUsers,
      verifiedUsers,
      recentRegistrations,
      usersByRole: usersByRole.map(item => ({
        role: item.role,
        count: parseInt(item.get('count'))
      }))
    };
  }
}

module.exports = new UserRepository();
