const auditLogRepository = require('../repositories/auditLog.repository');
const logger = require('../utils/logger.util');

const SENSITIVE_FIELDS = ['password', 'otp', 'refreshToken', 'token', 'secret'];

const sanitizeBody = (body) => {
  if (!body || typeof body !== 'object') return null;
  const sanitized = { ...body };
  SENSITIVE_FIELDS.forEach((field) => {
    if (sanitized[field] !== undefined) sanitized[field] = '[REDACTED]';
  });
  return sanitized;
};

const auditLogger = (resource) => {
  return async (req, res, next) => {
    const start = Date.now();
    const originalJson = res.json.bind(res);

    res.json = function (data) {
      res.locals.responseData = data;
      return originalJson(data);
    };

    res.on('finish', async () => {
      try {
        const responseTime = Date.now() - start;
        const shouldLog =
          req.method !== 'GET' ||
          res.statusCode >= 400 ||
          ['admin', 'authentication'].includes(resource);

        if (!shouldLog) return;

        const resourceId =
          req.params.id ||
          req.params.technicianId ||
          req.params.bookingId ||
          res.locals?.responseData?.data?._id ||
          null;

        await auditLogRepository.create({
          userId: req.user?._id || null,
          action: `${req.method} ${resource}`,
          resource,
          resourceId: resourceId?.toString() || null,
          method: req.method,
          endpoint: req.originalUrl,
          statusCode: res.statusCode,
          ipAddress: req.ip || req.connection?.remoteAddress,
          userAgent: req.get('user-agent'),
          requestBody: req.method !== 'GET' ? sanitizeBody(req.body) : null,
          responseTime,
          errorMessage:
            res.statusCode >= 400 ? res.locals?.responseData?.message || null : null,
          role: req.user?.role || null,
        });
      } catch (error) {
        logger.error(`Audit log error: ${error.message}`);
      }
    });

    next();
  };
};

module.exports = { auditLogger };
