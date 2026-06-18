const technicianRepository = require('../repositories/technician.repository');
const verificationRepository = require('../repositories/verification.repository');
const { processAndUploadImage, deleteFromR2, R2_FOLDERS } = require('../utils/upload.util');
const trustScoreService = require('./trustScore.service');
const logger = require('../utils/logger.util');

const createProfile = async (userId, profileData) => {
  const existing = await technicianRepository.findByUserId(userId);
  if (existing) throw new Error('Technician profile already exists');

  const technician = await technicianRepository.create({ userId, ...profileData });

  technician.profileCompleteness = technician.calculateProfileCompleteness();
  await technician.save();

  await verificationRepository.create({
    technicianId: technician._id,
    userId,
  });

  await trustScoreService.initializeScore(technician._id);

  return technician;
};

const updateProfile = async (userId, updateData) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const updated = await technicianRepository.updateById(technician._id, updateData);
  updated.profileCompleteness = updated.calculateProfileCompleteness();
  await updated.save();

  return updated;
};

const uploadProfilePhoto = async (userId, fileBuffer, originalName) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  if (technician.profilePhoto?.key) {
    await deleteFromR2(technician.profilePhoto.key);
  }

  const { url, key } = await processAndUploadImage(
    fileBuffer,
    R2_FOLDERS.PROFILE_PHOTOS,
    originalName,
    userId.toString(),
    { width: 400, height: 400, quality: 85 }
  );

  const updated = await technicianRepository.updateById(technician._id, {
    profilePhoto: { url, key },
  });

  updated.profileCompleteness = updated.calculateProfileCompleteness();
  await updated.save();

  return { profilePhoto: { url, key } };
};

const getPublicProfile = async (technicianId) => {
  const technician = await technicianRepository.findPublicProfile(technicianId);
  if (!technician) throw new Error('Technician not found');
  return technician;
};

const getMyProfile = async (userId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');
  return technician;
};

const updateAvailability = async (userId, isAvailable) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');
  return technicianRepository.updateAvailability(technician._id, isAvailable);
};

const updateOnlineStatus = async (technicianId, isOnline) => {
  return technicianRepository.updateOnlineStatus(technicianId, isOnline);
};

const listTechnicians = async (filters, paginationOptions) => {
  return technicianRepository.findWithPagination(
    { verificationStatus: 'approved', ...filters },
    paginationOptions
  );
};

module.exports = {
  createProfile,
  updateProfile,
  uploadProfilePhoto,
  getPublicProfile,
  getMyProfile,
  updateAvailability,
  updateOnlineStatus,
  listTechnicians,
};
