/**
 * @swagger
 * tags:
 *   name: Technician
 *   description: Technician profile management
 */
const express = require('express');
const router = express.Router();
const technicianController = require('../controllers/technician.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { requireTechnician } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadSingleImage, handleMulterError } = require('../middleware/upload.middleware');
const { uploadLimiter } = require('../middleware/rateLimiter.middleware');
const {
  createProfileSchema,
  updateProfileSchema,
  updateAvailabilitySchema,
} = require('../validators/technician.validator');

/**
 * @swagger
 * /technicians:
 *   get:
 *     summary: List approved technicians
 *     tags: [Technician]
 *     security: []
 */
router.get('/', optionalAuth, technicianController.listTechnicians);

/**
 * @swagger
 * /technicians/profile/me:
 *   get:
 *     summary: Get my technician profile
 *     tags: [Technician]
 */
router.get('/profile/me', authenticate, requireTechnician, technicianController.getMyProfile);

/**
 * @swagger
 * /technicians/profile:
 *   post:
 *     summary: Create technician profile
 *     tags: [Technician]
 */
router.post(
  '/profile',
  authenticate,
  requireTechnician,
  validate(createProfileSchema),
  technicianController.createProfile
);

/**
 * @swagger
 * /technicians/profile:
 *   patch:
 *     summary: Update technician profile
 *     tags: [Technician]
 */
router.patch(
  '/profile',
  authenticate,
  requireTechnician,
  validate(updateProfileSchema),
  technicianController.updateProfile
);

/**
 * @swagger
 * /technicians/profile/photo:
 *   post:
 *     summary: Upload profile photo
 *     tags: [Technician]
 */
router.post(
  '/profile/photo',
  authenticate,
  requireTechnician,
  uploadLimiter,
  uploadSingleImage.single('photo'),
  handleMulterError,
  technicianController.uploadProfilePhoto
);

/**
 * @swagger
 * /technicians/availability:
 *   patch:
 *     summary: Update availability status
 *     tags: [Technician]
 */
router.patch(
  '/availability',
  authenticate,
  requireTechnician,
  validate(updateAvailabilitySchema),
  technicianController.updateAvailability
);

/**
 * @swagger
 * /technicians/{technicianId}:
 *   get:
 *     summary: Get public technician profile
 *     tags: [Technician]
 *     security: []
 */
router.get('/:technicianId', optionalAuth, technicianController.getPublicProfile);

module.exports = router;
