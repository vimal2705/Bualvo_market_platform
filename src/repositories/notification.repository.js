const BaseRepository = require('./base.repository');
const { Notification } = require('../models/Notification');

class NotificationRepository extends BaseRepository {
  constructor() {
    super(Notification);
  }

  async findByUserId(userId, options = {}) {
    return this.findWithPagination({ userId }, {
      ...options,
      sort: { createdAt: -1 },
    });
  }

  async markAsRead(notificationId, userId) {
    return this.updateOne(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date() }
    );
  }

  async markAllAsRead(userId) {
    return this.model.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }

  async getUnreadCount(userId) {
    return this.model.countDocuments({ userId, isRead: false });
  }

  async markAsSent(notificationId, fcmMessageId) {
    return this.updateById(notificationId, {
      isSent: true,
      sentAt: new Date(),
      fcmMessageId,
    });
  }
}

module.exports = new NotificationRepository();
