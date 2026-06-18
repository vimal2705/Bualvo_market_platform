/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only platform management APIs
 */
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const verificationController = require('../controllers/verification.controller');
const reviewController = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/role.middleware');
const { auditLogger } = require('../middleware/audit.middleware');
const { validate } = require('../middleware/validate.middleware');
const { moderateReviewSchema } = require('../validators/review.validator');

const adminAuth = [authenticate, requireAdmin, auditLogger('admin')];

// Dashboard
router.get('/dashboard', ...adminAuth, adminController.getDashboard);
router.get('/analytics', ...adminAuth, adminController.getAnalytics);

// User management
router.get('/users', ...adminAuth, adminController.getUsers);
router.patch('/users/:userId/status', ...adminAuth, adminController.toggleUserStatus);

// Technician management
router.get('/technicians', ...adminAuth, adminController.getTechnicians);

// Verification management
router.get('/verifications/pending', ...adminAuth, verificationController.getPendingVerifications);
router.patch('/verifications/:technicianId/approve', ...adminAuth, verificationController.approveVerification);
router.patch('/verifications/:technicianId/reject', ...adminAuth, verificationController.rejectVerification);
router.patch('/verifications/:technicianId/suspend', ...adminAuth, verificationController.suspendTechnician);

// Booking management
router.get('/bookings', ...adminAuth, adminController.getBookings);

// Review moderation
router.get('/reviews/flagged', ...adminAuth, adminController.getFlaggedReviews);
router.patch('/reviews/:reviewId/moderate', ...adminAuth, validate(moderateReviewSchema), reviewController.moderateReview);

// Trust score
router.get('/trust/leaderboard', ...adminAuth, adminController.getTrustLeaderboard);
router.post('/trust/recalculate', ...adminAuth, adminController.recalculateTrustScores);

module.exports = router;
