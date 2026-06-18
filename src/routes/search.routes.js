/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Search and discover technicians
 */
const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');
const { optionalAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { searchLimiter } = require('../middleware/rateLimiter.middleware');
const { searchTechnicianSchema } = require('../validators/search.validator');

/**
 * @swagger
 * /search/technicians:
 *   get:
 *     summary: Search technicians with filters
 *     tags: [Search]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: lat
 *         schema: { type: number }
 *       - in: query
 *         name: lng
 *         schema: { type: number }
 *       - in: query
 *         name: distance
 *         schema: { type: number, default: 20 }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: minRating
 *         schema: { type: number }
 *       - in: query
 *         name: minTrustScore
 *         schema: { type: number }
 *       - in: query
 *         name: isAvailable
 *         schema: { type: boolean }
 */
router.get('/technicians', searchLimiter, optionalAuth, validate(searchTechnicianSchema, 'query'), searchController.search);

router.get('/top', optionalAuth, searchController.getTopTechnicians);

module.exports = router;
