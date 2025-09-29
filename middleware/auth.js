const jwtService = require('../services/jwtService');
const userRepository = require('../repositories/userRepository');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.unauthorized(res, 'Access token required');
    }

    const token = authHeader.substring(7);
    const decoded = jwtService.verifyAccessToken(token);
    
    const user = await userRepository.findById(decoded.userId);
    if (!user || user.status !== 'active') {
      logger.warn(`Authentication failed for user: ${decoded.userId}`);
      return ApiResponse.unauthorized(res, 'User not found or inactive');
    }

    req.user = user;
    next();
  } catch (error) {
    logger.warn('Authentication error:', error.message);
    return ApiResponse.unauthorized(res, 'Invalid or expired token');
  }
};

const authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.unauthorized(res, 'Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      logger.warn(`Authorization failed for user ${req.user.email}. Required roles: ${roles.join(', ')}, User role: ${req.user.role}`);
      return ApiResponse.forbidden(res, 'Insufficient permissions');
    }

    next();
  };
};

// Optional authentication - doesn't fail if no token provided
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwtService.verifyAccessToken(token);
      const user = await userRepository.findById(decoded.userId);
      
      if (user && user.status === 'active') {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
};

module.exports = { 
  authenticate, 
  authorize, 
  optionalAuth 
};
