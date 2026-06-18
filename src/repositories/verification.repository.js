const BaseRepository = require('./base.repository');
const TechnicianVerification = require('../models/TechnicianVerification');

class VerificationRepository extends BaseRepository {
  constructor() {
    super(TechnicianVerification);
  }

  async findByTechnicianId(technicianId) {
    return this.model.findOne({ technicianId });
  }

  async findPendingReviews(options = {}) {
    return this.findWithPagination(
      { status: { $in: ['submitted', 'under_review'] } },
      {
        ...options,
        sort: { submittedAt: 1 },
        populate: [
          { path: 'technicianId', select: 'firstName lastName phone email city serviceCategories' },
          { path: 'reviewedBy', select: 'email' },
        ],
      }
    );
  }

  async updateStatus(technicianId, status, adminId, reason = null) {
    const update = {
      status,
      reviewedAt: new Date(),
      reviewedBy: adminId,
      $push: {
        history: {
          status,
          changedBy: adminId,
          reason,
          changedAt: new Date(),
        },
      },
    };

    if (status === 'rejected') update.rejectionReason = reason;
    if (status === 'suspended') update.suspensionReason = reason;

    return this.updateOne({ technicianId }, update);
  }

  async markAsSubmitted(technicianId) {
    return this.updateOne(
      { technicianId },
      { status: 'submitted', submittedAt: new Date() }
    );
  }
}

module.exports = new VerificationRepository();
