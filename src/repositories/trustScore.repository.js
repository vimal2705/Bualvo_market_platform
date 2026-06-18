const BaseRepository = require('./base.repository');
const TrustScore = require('../models/TrustScore');

class TrustScoreRepository extends BaseRepository {
  constructor() {
    super(TrustScore);
  }

  async findByTechnicianId(technicianId) {
    return this.model.findOne({ technicianId });
  }

  async upsertScore(technicianId, scoreData) {
    return this.model.findOneAndUpdate(
      { technicianId },
      {
        ...scoreData,
        lastCalculatedAt: new Date(),
        $push: {
          history: {
            score: scoreData.totalScore,
            calculatedAt: new Date(),
          },
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  async getLeaderboard(limit = 10) {
    return this.model
      .find()
      .sort({ totalScore: -1 })
      .limit(limit)
      .populate('technicianId', 'firstName lastName profilePhoto city serviceCategories averageRating');
  }
}

module.exports = new TrustScoreRepository();
