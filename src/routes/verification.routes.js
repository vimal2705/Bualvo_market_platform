/**
 * @swagger
 * tags:
 *   name: Verification
 *   description: Technician identity verification
 */
const express = require('express');
const router = express.Router();
const verificationController = require('../controllers/verification.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireTechnician, requireAdmin } = require('../middleware/role.middleware');
const { uploadVerificationDocs, handleMulterError } = require('../middleware/upload.middleware');
const { uploadLimiter } = require('../middleware/rateLimiter.middleware');
const { auditLogger } = require('../middleware/audit.middleware');

router.get('/status', authenticate, requireTechnician, verificationController.getStatus);

router.post(
  '/upload/:docType',
  authenticate,
  requireTechnician,
  uploadLimiter,
  uploadVerificationDocs.single('document'),
  handleMulterError,
  verificationController.uploadDocument
);

router.post('/submit', authenticate, requireTechnician, verificationController.submitForReview);

// Admin routes
router.get('/pending', authenticate, requireAdmin, auditLogger('verification'), verificationController.getPendingVerifications);

router.patch(
  '/:technicianId/approve',
  authenticate,
  requireAdmin,
  auditLogger('verification'),
  verificationController.approveVerification
);

router.patch(
  '/:technicianId/reject',
  authenticate,
  requireAdmin,
  auditLogger('verification'),
  verificationController.rejectVerification
);

router.patch(
  '/:technicianId/suspend',
  authenticate,
  requireAdmin,
  auditLogger('verification'),
  verificationController.suspendTechnician
);

module.exports = router;
