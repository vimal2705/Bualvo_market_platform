const BaseRepository = require('./base.repository');
const AuditLog = require('../models/AuditLog');

class AuditLogRepository extends BaseRepository {
  constructor() {
    super(AuditLog);
  }

  async findByUserId(userId, options = {}) {
    return this.findWithPagination({ userId }, {
      ...options,
      sort: { createdAt: -1 },
    });
  }

  async findByResource(resource, options = {}) {
    return this.findWithPagination({ resource }, {
      ...options,
      sort: { createdAt: -1 },
    });
  }

  async getActivityStats(startDate, endDate) {
    return this.model.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalRequests: { $sum: 1 },
          errors: { $sum: { $cond: [{ $gte: ['$statusCode', 400] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);
  }
}

module.exports = new AuditLogRepository();
