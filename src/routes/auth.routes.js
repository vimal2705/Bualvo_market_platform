/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: |
 *     Firebase-based authentication.
 *
 *     **Phone Login flow:**
 *     1. App calls Firebase Phone Auth SDK → user enters OTP → Firebase verifies
 *     2. Firebase returns an ID token to the app
 *     3. App sends that ID token to `POST /auth/phone`
 *     4. Backend verifies it with Firebase Admin SDK → issues JWT
 *
 *     **Google Login flow:**
 *     1. App calls Firebase Google Auth SDK → user signs in
 *     2. Firebase returns an ID token to the app
 *     3. App sends that ID token to `POST /auth/google`
 *     4. Backend verifies it with Firebase Admin SDK → issues JWT
 */
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const { auditLogger } = require('../middleware/audit.middleware');
const {
  phoneLoginSchema,
  googleLoginSchema,
  refreshTokenSchema,
  updateFcmTokenSchema,
} = require('../validators/auth.validator');

/**
 * @swagger
 * /auth/phone:
 *   post:
 *     summary: Login or register via Firebase Phone Authentication
 *     tags: [Authentication]
 *     security: []
 *     description: |
 *       The app must complete Firebase Phone Auth (OTP) on the client side first.
 *       Pass the resulting Firebase ID token here. The backend verifies it
 *       server-side using Firebase Admin SDK and returns platform JWTs.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firebaseToken]
 *             properties:
 *               firebaseToken:
 *                 type: string
 *                 description: Firebase ID token obtained after phone OTP verification
 *               role:
 *                 type: string
 *                 enum: [technician, customer]
 *                 default: customer
 *                 description: Role for new users only (ignored for existing users)
 *               fcmToken:
 *                 type: string
 *                 description: Firebase Cloud Messaging token for push notifications
 *               deviceInfo:
 *                 type: string
 *                 description: Optional device identifier
 *     responses:
 *       200:
 *         description: Login or registration successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: Login successful }
 *                 data:
 *                   type: object
 *                   properties:
 *                     user: { type: object }
 *                     technicianProfile: { type: object, nullable: true }
 *                     accessToken: { type: string }
 *                     refreshToken: { type: string }
 *                     isNewUser: { type: boolean }
 *       400:
 *         description: Invalid or expired Firebase token
 *       429:
 *         description: Too many requests
 */
router.post(
  '/phone',
  authLimiter,
  validate(phoneLoginSchema),
  auditLogger('authentication'),
  authController.phoneLogin
);

/**
 * @swagger
 * /auth/google:
 *   post:
 *     summary: Login or register via Firebase Google Authentication
 *     tags: [Authentication]
 *     security: []
 *     description: |
 *       The app must complete Google sign-in via Firebase SDK first.
 *       Pass the resulting Firebase ID token here.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firebaseToken]
 *             properties:
 *               firebaseToken:
 *                 type: string
 *                 description: Firebase ID token obtained after Google sign-in
 *               role:
 *                 type: string
 *                 enum: [technician, customer]
 *                 default: customer
 *               fcmToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login or registration successful
 *       400:
 *         description: Invalid Firebase token
 */
router.post(
  '/google',
  authLimiter,
  validate(googleLoginSchema),
  auditLogger('authentication'),
  authController.googleLogin
);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Get a new access token using a refresh token
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: New access token issued
 *       401:
 *         description: Invalid or expired refresh token
 */
router.post('/refresh', validate(refreshTokenSchema), authController.refreshToken);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout from current device
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @swagger
 * /auth/logout-all:
 *   post:
 *     summary: Logout from all devices
 *     tags: [Authentication]
 */
router.post('/logout-all', authenticate, authController.logoutAll);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Get current authenticated user
 *     tags: [Authentication]
 */
router.get('/me', authenticate, authController.getMe);

/**
 * @swagger
 * /auth/fcm-token:
 *   patch:
 *     summary: Update FCM push notification token
 *     tags: [Authentication]
 */
router.patch(
  '/fcm-token',
  authenticate,
  validate(updateFcmTokenSchema),
  authController.updateFcmToken
);

module.exports = router;
