const rateLimit = require('express-rate-limit');
const config = require('../config/config');

const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
      timestamp: new Date().toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false
  });
};

module.exports = {
  global: createRateLimiter(
    config.rateLimit.windowMs,
    config.rateLimit.maxRequests,
    'Too many requests from this IP, please try again later'
  ),

  auth: createRateLimiter(
    config.rateLimit.authWindowMs,
    config.rateLimit.authMaxRequests,
    'Too many authentication attempts, please try again later'
  )
};
