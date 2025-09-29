const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../config/config').app; // Import app config

class JWTService {
  constructor() {
    this.validateConfig();
  }

  validateConfig() {
    if (!config.jwt.accessSecret || !config.jwt.refreshSecret) {
      throw new Error('JWT secrets must be configured in environment variables');
    }
    
    if (config.jwt.accessSecret.length < 32 || config.jwt.refreshSecret.length < 32) {
      throw new Error('JWT secrets must be at least 32 characters long');
    }
  }

  generateAccessToken(payload) {
    return jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry,
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      algorithm: 'HS256'
    });
  }

  generateRefreshToken() {
    return crypto.randomBytes(40).toString('hex');
  }

  verifyAccessToken(token) {
    try {
      return jwt.verify(token, config.jwt.accessSecret, {
        issuer: config.jwt.issuer,
        audience: config.jwt.audience,
        algorithms: ['HS256']
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new Error('Access token expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error('Invalid access token');
      }
      throw error;
    }
  }

  async hashRefreshToken(token) {
    return await bcrypt.hash(token, 10);
  }

  async verifyRefreshToken(token, hashedToken) {
    return await bcrypt.compare(token, hashedToken);
  }

  getTokenExpiration(days = 7) {
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }

  decodeTokenWithoutVerification(token) {
    return jwt.decode(token, { complete: true });
  }
}

module.exports = new JWTService();