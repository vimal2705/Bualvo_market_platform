const BaseRepository = require('./base.repository');
const { Review } = require('../models/Review');

class ReviewRepository extends BaseRepository {
  constructor() {
    super(Review);
  }

  async findByTechnicianId(technicianId, options = {}) {
    return this.findWithPagination(
      { technicianId, isVisible: true, moderationStatus: 'active' },
      {
        ...options,
        sort: { createdAt: -1 },
        populate: { path: 'customerId', select: 'email' },
      }
    );
  }

  async findByBookingId(bookingId) {
    return this.model.findOne({ bookingId });
  }

  async findByQrToken(qrTokenId) {
    return this.model.findOne({ qrTokenId });
  }

  async checkDuplicate(technicianId, customerId, bookingId) {
    const filter = { technicianId, customerId };
    if (bookingId) filter.bookingId = bookingId;
    return this.model.exists(filter);
  }

  async getRatingStats(technicianId) {
    const result = await this.model.aggregate([
      {
        $match: {
          technicianId: new (require('mongoose').Types.ObjectId)(technicianId),
          isVisible: true,
          moderationStatus: 'active',
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
          rating5: { $sum: { $cond: [{ $eq: ['$rating', 5] }, 1, 0] } },
          rating4: { $sum: { $cond: [{ $eq: ['$rating', 4] }, 1, 0] } },
          rating3: { $sum: { $cond: [{ $eq: ['$rating', 3] }, 1, 0] } },
          rating2: { $sum: { $cond: [{ $eq: ['$rating', 2] }, 1, 0] } },
          rating1: { $sum: { $cond: [{ $eq: ['$rating', 1] }, 1, 0] } },
        },
      },
    ]);
    return result[0] || { averageRating: 0, totalReviews: 0 };
  }

  async getTagFrequency(technicianId) {
    return this.model.aggregate([
      {
        $match: {
          technicianId: new (require('mongoose').Types.ObjectId)(technicianId),
          isVisible: true,
        },
      },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
  }

  async countRepeatCustomers(technicianId) {
    const result = await this.model.aggregate([
      { $match: { technicianId: new (require('mongoose').Types.ObjectId)(technicianId) } },
      { $group: { _id: '$customerId', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
      { $count: 'repeatCustomers' },
    ]);
    return result[0]?.repeatCustomers || 0;
  }

  async findFlaggedReviews(options = {}) {
    return this.findWithPagination(
      { moderationStatus: 'flagged' },
      {
        ...options,
        populate: [
          { path: 'technicianId', select: 'firstName lastName' },
          { path: 'customerId', select: 'email phone' },
        ],
      }
    );
  }
}

module.exports = new ReviewRepository();
