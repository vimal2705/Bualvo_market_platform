const { verifyAccessToken } = require('../utils/jwt.util');
const userRepository = require('../repositories/user.repository');
const { sendUnauthorized } = require('../utils/response.util');
const logger = require('../utils/logger.util');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendUnauthorized(res, 'Access token required');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendUnauthorized(res, 'Access token expired');
      }
      return sendUnauthorized(res, 'Invalid access token');
    }

    const user = await userRepository.findById(decoded.userId);
    if (!user) {
      return sendUnauthorized(res, 'User not found');
    }
    if (!user.isActive) {
      return sendUnauthorized(res, 'Account has been deactivated');
    }

    req.user = user;
    req.userId = user._id.toString();
    next();
  } catch (error) {
    logger.error(`Authentication error: ${error.message}`);
    return sendUnauthorized(res, 'Authentication failed');
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    const user = await userRepository.findById(decoded.userId);
    if (user && user.isActive) {
      req.user = user;
      req.userId = user._id.toString();
    }
  } catch {
    // Silently continue without auth for optional routes
  }
  next();
};

module.exports = { authenticate, optionalAuth };
