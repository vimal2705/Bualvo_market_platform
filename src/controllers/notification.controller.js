const notificationService = require('../services/notification.service');
const { sendSuccess, sendPaginated } = require('../utils/response.util');
const { getPaginationParams } = require('../utils/pagination.util');

const getMyNotifications = async (req, res, next) => {
  try {
    const { page, limit } = getPaginationParams(req.query);
    const result = await notificationService.getMyNotifications(req.userId, { page, limit });
    return sendPaginated(res, 'Notifications fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markRead(req.params.notificationId, req.userId);
    return sendSuccess(res, 'Notification marked as read', notification);
  } catch (error) {
    next(error);
  }
};

const markAllRead = async (req, res, next) => {
  try {
    const result = await notificationService.markAllRead(req.userId);
    return sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const result = await notificationService.getUnreadCount(req.userId);
    return sendSuccess(res, 'Unread count', result);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyNotifications, markRead, markAllRead, getUnreadCount };
