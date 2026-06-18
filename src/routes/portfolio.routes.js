/**
 * @swagger
 * tags:
 *   name: Portfolio
 *   description: Technician portfolio media management
 */
const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolio.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { requireTechnician } = require('../middleware/role.middleware');
const { uploadPortfolioMedia, handleMulterError } = require('../middleware/upload.middleware');
const { uploadLimiter } = require('../middleware/rateLimiter.middleware');

router.post(
  '/upload',
  authenticate,
  requireTechnician,
  uploadLimiter,
  uploadPortfolioMedia.single('media'),
  handleMulterError,
  portfolioController.uploadMedia
);

router.get('/:technicianId', optionalAuth, portfolioController.getPortfolio);

router.patch('/:itemId', authenticate, requireTechnician, portfolioController.updateItem);

router.delete('/:itemId', authenticate, requireTechnician, portfolioController.deleteItem);

router.put('/reorder', authenticate, requireTechnician, portfolioController.reorder);

module.exports = router;
