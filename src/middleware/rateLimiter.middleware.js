const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/response.util');

const createLimiter = (options) =>
  rateLimit({
    windowMs: options.windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: options.max || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      return sendError(
        res,
        options.message || 'Too many requests, please try again later.',
        429
      );
    },
    skip: (req) => process.env.NODE_ENV === 'test',
    ...options,
  });

const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again after 15 minutes.',
});

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10'),
  message: 'Too many authentication attempts, please try again after 15 minutes.',
});

const otpLimiter = createLimiter({
  windowMs: 10 * 60 * 1000,
  max: 3,
  message: 'Too many OTP requests. Please wait 10 minutes before trying again.',
});

const uploadLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: 'Upload limit exceeded. Please try again after an hour.',
});

const searchLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Too many search requests. Please slow down.',
});

module.exports = {
  globalLimiter,
  authLimiter,
  otpLimiter,
  uploadLimiter,
  searchLimiter,
};
