const jwt = require('jsonwebtoken');
const JWT_CONFIG = require('../config/jwt');

const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_CONFIG.access.secret, {
    expiresIn: JWT_CONFIG.access.expiresIn,
    issuer: 'bualvo-platform',
  });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, JWT_CONFIG.refresh.secret, {
    expiresIn: JWT_CONFIG.refresh.expiresIn,
    issuer: 'bualvo-platform',
  });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, JWT_CONFIG.access.secret, { issuer: 'bualvo-platform' });
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, JWT_CONFIG.refresh.secret, { issuer: 'bualvo-platform' });
};

const decodeToken = (token) => {
  return jwt.decode(token);
};

const getRefreshTokenExpiry = () => {
  const days = parseInt(process.env.JWT_REFRESH_EXPIRES_IN || '7d') || 7;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);
  return expiresAt;
};

const generateTokenPair = (payload) => {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  return { accessToken, refreshToken };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
  getRefreshTokenExpiry,
  generateTokenPair,
};
