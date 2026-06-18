const { sendForbidden, sendUnauthorized } = require('../utils/response.util');

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendUnauthorized(res, 'Authentication required');
    }
    if (!roles.includes(req.user.role)) {
      return sendForbidden(res, `Access restricted to: ${roles.join(', ')}`);
    }
    next();
  };
};

const requireAdmin = requireRole('admin');
const requireTechnician = requireRole('technician');
const requireCustomer = requireRole('customer');
const requireAdminOrTechnician = requireRole('admin', 'technician');

const requireOwnerOrAdmin = (getResourceUserId) => {
  return async (req, res, next) => {
    if (!req.user) return sendUnauthorized(res);

    if (req.user.role === 'admin') return next();

    const resourceUserId = await getResourceUserId(req);
    if (!resourceUserId) return sendForbidden(res, 'Resource not found');

    if (resourceUserId.toString() !== req.userId) {
      return sendForbidden(res, 'You do not have permission to access this resource');
    }
    next();
  };
};

module.exports = {
  requireRole,
  requireAdmin,
  requireTechnician,
  requireCustomer,
  requireAdminOrTechnician,
  requireOwnerOrAdmin,
};
