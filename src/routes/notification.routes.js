/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Push notification management
 */
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', authenticate, notificationController.getMyNotifications);
router.get('/unread-count', authenticate, notificationController.getUnreadCount);
router.patch('/read-all', authenticate, notificationController.markAllRead);
router.patch('/:notificationId/read', authenticate, notificationController.markRead);

module.exports = router;
