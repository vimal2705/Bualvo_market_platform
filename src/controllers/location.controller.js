const locationService = require('../services/location.service');
const technicianRepository = require('../repositories/technician.repository');
const { sendSuccess, sendNotFound } = require('../utils/response.util');

const updateLocation = async (req, res, next) => {
  try {
    const technician = await technicianRepository.findByUserId(req.userId);
    if (!technician) return sendNotFound(res, 'Technician profile not found');

    const location = await locationService.updateLocation(technician._id, req.userId, req.body);
    return sendSuccess(res, 'Location updated', location);
  } catch (error) {
    next(error);
  }
};

const getLocation = async (req, res, next) => {
  try {
    const location = await locationService.getLocation(req.params.technicianId);
    if (!location) return sendNotFound(res, 'Location not found');
    return sendSuccess(res, 'Location fetched', location);
  } catch (error) {
    next(error);
  }
};

const findNearby = async (req, res, next) => {
  try {
    const { lat, lng, distance, category } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'lat and lng are required' });
    }

    const results = await locationService.findNearby({
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      maxDistanceKm: parseFloat(distance) || 20,
      filters: category ? { serviceCategory: category } : {},
    });

    return sendSuccess(res, 'Nearby technicians found', results);
  } catch (error) {
    next(error);
  }
};

module.exports = { updateLocation, getLocation, findNearby };
