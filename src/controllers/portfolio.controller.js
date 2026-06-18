const portfolioService = require('../services/portfolio.service');
const { sendSuccess, sendCreated, sendNotFound } = require('../utils/response.util');

const uploadMedia = async (req, res, next) => {
  try {
    if (!req.file) return sendNotFound(res, 'No file uploaded');
    const mediaType = req.query.type === 'video' ? 'video' : 'image';
    const item = await portfolioService.uploadMedia(req.userId, req.file, mediaType);
    return sendCreated(res, 'Media uploaded successfully', item);
  } catch (error) {
    next(error);
  }
};

const getPortfolio = async (req, res, next) => {
  try {
    const { technicianId } = req.params;
    const type = req.query.type || null;
    const items = await portfolioService.getPortfolio(technicianId, type);
    return sendSuccess(res, 'Portfolio fetched', items);
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const item = await portfolioService.updateItem(req.userId, req.params.itemId, req.body);
    return sendSuccess(res, 'Portfolio item updated', item);
  } catch (error) {
    next(error);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const result = await portfolioService.deleteItem(req.userId, req.params.itemId);
    return sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

const reorder = async (req, res, next) => {
  try {
    const result = await portfolioService.reorder(req.userId, req.body.orderedIds);
    return sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadMedia, getPortfolio, updateItem, deleteItem, reorder };
