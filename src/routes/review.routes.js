/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Technician review system
 */
const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireCustomer, requireTechnician, requireAdmin } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadMultipleImages, handleMulterError } = require('../middleware/upload.middleware');
const {
  createReviewSchema,
  createQRReviewSchema,
  technicianResponseSchema,
  moderateReviewSchema,
} = require('../validators/review.validator');

router.post(
  '/',
  authenticate,
  requireCustomer,
  uploadMultipleImages.array('photos', 5),
  handleMulterError,
  validate(createReviewSchema),
  reviewController.createReview
);

router.post(
  '/qr',
  authenticate,
  validate(createQRReviewSchema),
  reviewController.createQRReview
);

router.get('/technician/:technicianId', reviewController.getTechnicianReviews);

router.post(
  '/:reviewId/response',
  authenticate,
  requireTechnician,
  validate(technicianResponseSchema),
  reviewController.addTechnicianResponse
);

router.patch(
  '/:reviewId/moderate',
  authenticate,
  requireAdmin,
  validate(moderateReviewSchema),
  reviewController.moderateReview
);

module.exports = router;
