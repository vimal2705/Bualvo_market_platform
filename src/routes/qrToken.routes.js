/**
 * @swagger
 * tags:
 *   name: QR Review
 *   description: QR code based review generation
 */
const express = require('express');
const router = express.Router();
const qrTokenController = require('../controllers/qrToken.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireTechnician } = require('../middleware/role.middleware');

router.post('/generate', authenticate, requireTechnician, qrTokenController.generateQRToken);

router.get('/active', authenticate, requireTechnician, qrTokenController.getActiveToken);

router.get('/validate/:token', qrTokenController.validateToken);

module.exports = router;
