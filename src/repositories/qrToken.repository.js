const BaseRepository = require('./base.repository');
const QRToken = require('../models/QRToken');

class QRTokenRepository extends BaseRepository {
  constructor() {
    super(QRToken);
  }

  async findByToken(token) {
    return this.model.findOne({ token });
  }

  async findActiveByTechnician(technicianId) {
    return this.model.findOne({
      technicianId,
      isActive: true,
      isUsed: false,
      expiresAt: { $gt: new Date() },
    });
  }

  async deactivateAllForTechnician(technicianId) {
    return this.model.updateMany({ technicianId }, { isActive: false });
  }

  async markAsUsed(tokenId, userId, reviewId) {
    return this.updateById(tokenId, {
      isUsed: true,
      usedAt: new Date(),
      usedBy: userId,
      reviewId,
    });
  }

  async incrementScan(tokenId) {
    return this.model.findByIdAndUpdate(
      tokenId,
      { $inc: { scanCount: 1 }, lastScannedAt: new Date() },
      { new: true }
    );
  }
}

module.exports = new QRTokenRepository();
