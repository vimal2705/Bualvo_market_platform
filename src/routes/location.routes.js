/**
 * @swagger
 * tags:
 *   name: Location
 *   description: Real-time location tracking
 */
const express = require('express');
const router = express.Router();
const locationController = require('../controllers/location.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { requireTechnician } = require('../middleware/role.middleware');

router.put('/update', authenticate, requireTechnician, locationController.updateLocation);

router.get('/nearby', optionalAuth, locationController.findNearby);

router.get('/:technicianId', optionalAuth, locationController.getLocation);

module.exports = router;
