/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Service booking management
 */
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireCustomer } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadMultipleImages, handleMulterError } = require('../middleware/upload.middleware');
const { createBookingSchema, updateBookingStatusSchema } = require('../validators/booking.validator');
const { auditLogger } = require('../middleware/audit.middleware');

router.post(
  '/',
  authenticate,
  requireCustomer,
  uploadMultipleImages.array('photos', 5),
  handleMulterError,
  validate(createBookingSchema),
  auditLogger('booking'),
  bookingController.createBooking
);

router.get('/my', authenticate, bookingController.getMyBookings);

router.get('/:bookingId', authenticate, bookingController.getBookingById);

router.patch(
  '/:bookingId/status',
  authenticate,
  validate(updateBookingStatusSchema),
  auditLogger('booking'),
  bookingController.updateStatus
);

module.exports = router;
