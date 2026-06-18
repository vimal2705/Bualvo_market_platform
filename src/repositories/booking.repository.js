const BaseRepository = require('./base.repository');
const { Booking } = require('../models/Booking');
const mongoose = require('mongoose');

class BookingRepository extends BaseRepository {
  constructor() {
    super(Booking);
  }

  async findByTechnicianId(technicianId, options = {}) {
    return this.findWithPagination({ technicianId }, {
      ...options,
      sort: { createdAt: -1 },
      populate: { path: 'customerId', select: 'email phone' },
    });
  }

  async findByCustomerId(customerId, options = {}) {
    return this.findWithPagination({ customerId }, {
      ...options,
      sort: { createdAt: -1 },
      populate: { path: 'technicianId', select: 'firstName lastName profilePhoto averageRating' },
    });
  }

  async updateStatus(bookingId, status, changedBy, note = '') {
    return this.model.findByIdAndUpdate(
      bookingId,
      {
        status,
        $push: { statusHistory: { status, changedBy, note, changedAt: new Date() } },
      },
      { new: true }
    );
  }

  async getPendingCountForTechnician(technicianId) {
    return this.model.countDocuments({ technicianId, status: 'pending' });
  }

  async getTechnicianStats(technicianId) {
    return this.model.aggregate([
      { $match: { technicianId: new mongoose.Types.ObjectId(technicianId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$finalCost' },
        },
      },
    ]);
  }

  async getRecentCompletedBookings(technicianId, days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);
    return this.model.find({
      technicianId,
      status: 'completed',
      completedAt: { $gte: since },
    });
  }

  async getAdminDashboardStats() {
    return this.model.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$finalCost' },
        },
      },
    ]);
  }

  async getBookingsTimeSeries(startDate, endDate) {
    return this.model.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  }
}

module.exports = new BookingRepository();
