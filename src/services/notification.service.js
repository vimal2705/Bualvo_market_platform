const notificationRepository = require('../repositories/notification.repository');
const userRepository = require('../repositories/user.repository');
const { getFirebaseMessaging } = require('../config/firebase');
const logger = require('../utils/logger.util');

const createAndSend = async ({ userId, type, title, body, data = {}, referenceId = null, referenceModel = null }) => {
  const notification = await notificationRepository.create({
    userId,
    type,
    title,
    body,
    data,
    referenceId,
    referenceModel,
  });

  try {
    const user = await userRepository.findById(userId);
    if (user?.fcmToken) {
      await sendPushNotification(user.fcmToken, { title, body, data });
      await notificationRepository.markAsSent(notification._id, 'sent');
    }
  } catch (pushError) {
    logger.warn(`Push notification failed for user ${userId}: ${pushError.message}`);
  }

  return notification;
};

const sendPushNotification = async (fcmToken, { title, body, data = {} }) => {
  const messaging = getFirebaseMessaging();
  if (!messaging) {
    logger.warn('Firebase messaging not available');
    return null;
  }

  const message = {
    token: fcmToken,
    notification: { title, body },
    data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
    android: {
      notification: {
        sound: 'default',
        clickAction: 'FLUTTER_NOTIFICATION_CLICK',
        priority: 'high',
      },
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
          badge: 1,
        },
      },
    },
  };

  const result = await messaging.send(message);
  logger.info(`Push notification sent: ${result}`);
  return result;
};

const sendMulticast = async (fcmTokens, { title, body, data = {} }) => {
  const messaging = getFirebaseMessaging();
  if (!messaging || !fcmTokens.length) return null;

  const message = {
    tokens: fcmTokens.filter(Boolean),
    notification: { title, body },
    data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
  };

  try {
    const result = await messaging.sendEachForMulticast(message);
    logger.info(`Multicast: ${result.successCount} sent, ${result.failureCount} failed`);
    return result;
  } catch (error) {
    logger.error(`Multicast notification failed: ${error.message}`);
  }
};

const notifyAdmins = async ({ type, title, body, data }) => {
  const admins = await userRepository.findActiveAdmins();
  const tokens = admins.map((a) => a.fcmToken).filter(Boolean);

  for (const admin of admins) {
    await notificationRepository.create({ userId: admin._id, type, title, body, data });
  }

  if (tokens.length) {
    await sendMulticast(tokens, { title, body, data });
  }
};

const getMyNotifications = async (userId, options) => {
  return notificationRepository.findByUserId(userId, options);
};

const markRead = async (notificationId, userId) => {
  const notification = await notificationRepository.markAsRead(notificationId, userId);
  if (!notification) throw new Error('Notification not found');
  return notification;
};

const markAllRead = async (userId) => {
  await notificationRepository.markAllAsRead(userId);
  return { message: 'All notifications marked as read' };
};

const getUnreadCount = async (userId) => {
  const count = await notificationRepository.getUnreadCount(userId);
  return { count };
};

module.exports = {
  createAndSend,
  sendPushNotification,
  sendMulticast,
  notifyAdmins,
  getMyNotifications,
  markRead,
  markAllRead,
  getUnreadCount,
};
