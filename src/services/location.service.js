const locationRepository = require('../repositories/location.repository');
const technicianRepository = require('../repositories/technician.repository');
const logger = require('../utils/logger.util');

const updateLocation = async (technicianId, userId, coords) => {
  const { lat, lng } = coords;
  if (!lat || !lng) throw new Error('Latitude and longitude are required');

  const location = await locationRepository.upsertLocation(technicianId, userId, coords);
  return location;
};

const getLocation = async (technicianId) => {
  return locationRepository.findByTechnicianId(technicianId);
};

const setOffline = async (technicianId) => {
  await locationRepository.setOffline(technicianId);
  await technicianRepository.updateOnlineStatus(technicianId, false);
};

const findNearby = async ({ lat, lng, maxDistanceKm = 20, filters = {} }) => {
  const maxDistanceMeters = maxDistanceKm * 1000;
  const results = await locationRepository.findNearby(lat, lng, maxDistanceMeters, filters);

  return results
    .filter((r) => r.technicianId !== null)
    .map((r) => ({
      technician: r.technicianId,
      coordinates: {
        lat: r.location.coordinates[1],
        lng: r.location.coordinates[0],
      },
      lastUpdated: r.lastUpdated,
      isLive: r.isLive,
    }));
};

module.exports = { updateLocation, getLocation, setOffline, findNearby };
