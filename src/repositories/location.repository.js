const BaseRepository = require('./base.repository');
const Location = require('../models/Location');

class LocationRepository extends BaseRepository {
  constructor() {
    super(Location);
  }

  async upsertLocation(technicianId, userId, coords) {
    return this.model.findOneAndUpdate(
      { technicianId },
      {
        userId,
        technicianId,
        location: { type: 'Point', coordinates: [coords.lng, coords.lat] },
        accuracy: coords.accuracy || null,
        speed: coords.speed || null,
        heading: coords.heading || null,
        isLive: true,
        lastUpdated: new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  async findByTechnicianId(technicianId) {
    return this.model.findOne({ technicianId });
  }

  async setOffline(technicianId) {
    return this.updateOne({ technicianId }, { isLive: false });
  }

  async findNearby(lat, lng, maxDistanceMeters, filters = {}) {
    const query = {
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: maxDistanceMeters,
        },
      },
      ...filters,
    };
    return this.model.find(query).populate({
      path: 'technicianId',
      match: { verificationStatus: 'approved' },
      select: 'firstName lastName profilePhoto serviceCategories averageRating trustScore isAvailable',
    });
  }
}

module.exports = new LocationRepository();
