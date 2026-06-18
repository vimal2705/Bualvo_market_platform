const JWT_CONFIG = {
  access: {
    secret: process.env.JWT_ACCESS_SECRET || 'fallback_access_secret_change_in_production',
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  },
  refresh: {
    secret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_change_in_production',
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
};

module.exports = JWT_CONFIG;
