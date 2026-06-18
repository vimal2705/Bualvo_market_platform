const portfolioRepository = require('../repositories/portfolio.repository');
const technicianRepository = require('../repositories/technician.repository');
const {
  processAndUploadImage,
  uploadVideo,
  deleteFromR2,
  R2_FOLDERS,
  validateFile,
} = require('../utils/upload.util');

const MAX_IMAGES = 20;
const MAX_VIDEOS = 5;

const uploadMedia = async (userId, file, mediaType = 'image') => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const validation = validateFile(file, mediaType);
  if (!validation.valid) throw new Error(validation.reason);

  const counts = await portfolioRepository.countByTechnician(technician._id);
  const typeCount = counts.find((c) => c._id === mediaType)?.count || 0;
  const maxCount = mediaType === 'image' ? MAX_IMAGES : MAX_VIDEOS;

  if (typeCount >= maxCount) {
    throw new Error(`Maximum ${maxCount} ${mediaType}s allowed`);
  }

  let fileData;
  if (mediaType === 'image') {
    fileData = await processAndUploadImage(
      file.buffer,
      R2_FOLDERS.PORTFOLIO_IMAGES,
      file.originalname,
      userId.toString(),
      { width: 1200, quality: 85, generateThumbnail: true }
    );
  } else {
    fileData = await uploadVideo(file.buffer, file.originalname, userId.toString());
  }

  const order = typeCount;

  const item = await portfolioRepository.create({
    technicianId: technician._id,
    type: mediaType,
    url: fileData.url,
    key: fileData.key,
    thumbnailUrl: fileData.thumbnailUrl || null,
    thumbnailKey: fileData.thumbnailKey || null,
    size: fileData.size,
    mimeType: file.mimetype,
    order,
  });

  return item;
};

const getPortfolio = async (technicianId, type = null) => {
  return portfolioRepository.findByTechnicianId(technicianId, type);
};

const updateItem = async (userId, itemId, updateData) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const item = await portfolioRepository.updateOne(
    { _id: itemId, technicianId: technician._id },
    updateData
  );
  if (!item) throw new Error('Portfolio item not found');
  return item;
};

const deleteItem = async (userId, itemId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const item = await portfolioRepository.findOne({ _id: itemId, technicianId: technician._id });
  if (!item) throw new Error('Portfolio item not found');

  await deleteFromR2(item.key);
  if (item.thumbnailKey) await deleteFromR2(item.thumbnailKey);

  await portfolioRepository.softDelete(itemId, technician._id);
  return { message: 'Portfolio item deleted' };
};

const reorder = async (userId, orderedIds) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  await portfolioRepository.reorder(technician._id, orderedIds);
  return { message: 'Portfolio reordered' };
};

module.exports = { uploadMedia, getPortfolio, updateItem, deleteItem, reorder };
