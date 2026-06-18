const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const technicianRoutes = require('./technician.routes');
const verificationRoutes = require('./verification.routes');
const portfolioRoutes = require('./portfolio.routes');
const locationRoutes = require('./location.routes');
const reviewRoutes = require('./review.routes');
const qrTokenRoutes = require('./qrToken.routes');
const bookingRoutes = require('./booking.routes');
const searchRoutes = require('./search.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');

router.use('/auth', authRoutes);
router.use('/technicians', technicianRoutes);
router.use('/verification', verificationRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/location', locationRoutes);
router.use('/reviews', reviewRoutes);
router.use('/qr', qrTokenRoutes);
router.use('/bookings', bookingRoutes);
router.use('/search', searchRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
