const BaseRepository = require('./base.repository');
const { Technician } = require('../models/Technician');

class TechnicianRepository extends BaseRepository {
  constructor() {
    super(Technician);
  }

  async findByUserId(userId) {
    return this.model.findOne({ userId });
  }

  async findPublicProfile(technicianId) {
    return this.model
      .findById(technicianId)
      .populate('userId', 'email phone isEmailVerified isPhoneVerified');
  }

  async updateOnlineStatus(technicianId, isOnline) {
    const update = { isOnline };
    if (!isOnline) update.lastSeen = new Date();
    return this.updateById(technicianId, update);
  }

  async updateAvailability(technicianId, isAvailable) {
    return this.updateById(technicianId, { isAvailable });
  }

  async updateRatingStats(technicianId, averageRating, totalReviews) {
    return this.updateById(technicianId, { averageRating, totalReviews });
  }

  async updateTrustScore(technicianId, trustScore) {
    return this.updateById(technicianId, { trustScore });
  }

  async incrementBookingCount(technicianId) {
    return this.model.findByIdAndUpdate(
      technicianId,
      { $inc: { totalBookings: 1 } },
      { new: true }
    );
  }

  async incrementCompletedBookings(technicianId) {
    return this.model.findByIdAndUpdate(
      technicianId,
      { $inc: { completedBookings: 1 } },
      { new: true }
    );
  }

  async searchNearby(filters) {
    const {
      lat,
      lng,
      maxDistance = 20000,
      serviceCategory,
      minRating,
      minTrustScore,
      isAvailable,
      city,
      page = 1,
      limit = 20,
      sort = { trustScore: -1 },
    } = filters;

    const matchStage = { verificationStatus: 'approved' };

    if (serviceCategory) matchStage.serviceCategories = serviceCategory;
    if (minRating) matchStage.averageRating = { $gte: minRating };
    if (minTrustScore) matchStage.trustScore = { $gte: minTrustScore };
    if (typeof isAvailable === 'boolean') matchStage.isAvailable = isAvailable;
    if (city) matchStage.city = { $regex: city, $options: 'i' };

    if (lat && lng) {
      const pipeline = [
        {
          $lookup: {
            from: 'locations',
            localField: '_id',
            foreignField: 'technicianId',
            as: 'locationData',
          },
        },
        { $unwind: { path: '$locationData', preserveNullAndEmpty: false } },
        {
          $match: {
            ...matchStage,
            'locationData.location': {
              $geoWithin: {
                $centerSphere: [[lng, lat], maxDistance / 6378100],
              },
            },
          },
        },
        {
          $addFields: {
            distance: {
              $multiply: [
                {
                  $acos: {
                    $min: [
                      1,
                      {
                        $add: [
                          {
                            $multiply: [
                              { $sin: { $degreesToRadians: lat } },
                              { $sin: { $degreesToRadians: { $arrayElemAt: ['$locationData.location.coordinates', 1] } } },
                            ],
                          },
                          {
                            $multiply: [
                              { $cos: { $degreesToRadians: lat } },
                              { $cos: { $degreesToRadians: { $arrayElemAt: ['$locationData.location.coordinates', 1] } } },
                              {
                                $cos: {
                                  $degreesToRadians: {
                                    $subtract: [
                                      lng,
                                      { $arrayElemAt: ['$locationData.location.coordinates', 0] },
                                    ],
                                  },
                                },
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                },
                6371,
              ],
            },
          },
        },
        { $sort: sort },
        { $skip: (page - 1) * limit },
        { $limit: limit },
      ];

      return this.model.aggregate(pipeline);
    }

    return this.findWithPagination(matchStage, { page, limit, sort });
  }

  async getAnalytics() {
    return this.model.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'approved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'pending'] }, 1, 0] } },
          suspended: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'suspended'] }, 1, 0] } },
          avgRating: { $avg: '$averageRating' },
          avgTrustScore: { $avg: '$trustScore' },
        },
      },
    ]);
  }
}

module.exports = new TechnicianRepository();
