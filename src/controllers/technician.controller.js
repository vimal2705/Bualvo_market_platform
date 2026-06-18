const technicianService = require('../services/technician.service');
const { sendSuccess, sendCreated, sendPaginated, sendNotFound } = require('../utils/response.util');
const { getPaginationParams } = require('../utils/pagination.util');

const createProfile = async (req, res, next) => {
  try {
    const technician = await technicianService.createProfile(req.userId, req.body);
    return sendCreated(res, 'Technician profile created successfully', technician);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const technician = await technicianService.updateProfile(req.userId, req.body);
    return sendSuccess(res, 'Profile updated successfully', technician);
  } catch (error) {
    next(error);
  }
};

const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) return sendNotFound(res, 'No file uploaded');
    const result = await technicianService.uploadProfilePhoto(
      req.userId,
      req.file.buffer,
      req.file.originalname
    );
    return sendSuccess(res, 'Profile photo uploaded', result);
  } catch (error) {
    next(error);
  }
};

const getMyProfile = async (req, res, next) => {
  try {
    const technician = await technicianService.getMyProfile(req.userId);
    return sendSuccess(res, 'Profile fetched', technician);
  } catch (error) {
    next(error);
  }
};

const getPublicProfile = async (req, res, next) => {
  try {
    const technician = await technicianService.getPublicProfile(req.params.technicianId);
    if (!technician) return sendNotFound(res, 'Technician not found');
    return sendSuccess(res, 'Technician profile fetched', technician);
  } catch (error) {
    next(error);
  }
};

const updateAvailability = async (req, res, next) => {
  try {
    const technician = await technicianService.updateAvailability(req.userId, req.body.isAvailable);
    return sendSuccess(res, `Availability set to ${req.body.isAvailable}`, technician);
  } catch (error) {
    next(error);
  }
};

const listTechnicians = async (req, res, next) => {
  try {
    const { page, limit } = getPaginationParams(req.query);
    const filters = {};
    if (req.query.city) filters.city = { $regex: req.query.city, $options: 'i' };
    if (req.query.category) filters.serviceCategories = req.query.category;

    const result = await technicianService.listTechnicians(filters, { page, limit });
    return sendPaginated(res, 'Technicians fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProfile,
  updateProfile,
  uploadProfilePhoto,
  getMyProfile,
  getPublicProfile,
  updateAvailability,
  listTechnicians,
};
