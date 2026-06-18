const admin = require('firebase-admin');
const logger = require('../utils/logger.util');

let firebaseApp = null;

const initializeFirebase = () => {
  if (firebaseApp) return firebaseApp;

  if (
    !process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !process.env.FIREBASE_PRIVATE_KEY
  ) {
    logger.warn('Firebase credentials not fully configured. Push notifications disabled.');
    return null;
  }

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });

    logger.info('Firebase Admin SDK initialized');
    return firebaseApp;
  } catch (error) {
    logger.error(`Firebase initialization error: ${error.message}`);
    return null;
  }
};

const getFirebaseMessaging = () => {
  if (!firebaseApp) return null;
  return admin.messaging();
};

module.exports = { initializeFirebase, getFirebaseMessaging };
