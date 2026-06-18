const reviewService = require('../services/review.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/response.util');
const { getPaginationParams } = require('../utils/pagination.util');

const createReview = async (req, res, next) => {
  try {
    const review = await reviewService.createReview(req.userId, req.body, req.files || []);
    return sendCreated(res, 'Review submitted successfully', review);
  } catch (error) {
    next(error);
  }
};

const createQRReview = async (req, res, next) => {
  try {
    const review = await reviewService.createQRReview(req.userId, req.body);
    return sendCreated(res, 'Review submitted via QR code', review);
  } catch (error) {
    next(error);
  }
};

const getTechnicianReviews = async (req, res, next) => {
  try {
    const { page, limit } = getPaginationParams(req.query);
    const result = await reviewService.getTechnicianReviews(req.params.technicianId, { page, limit });
    return res.status(200).json({
      success: true,
      message: 'Reviews fetched',
      data: result.data,
      pagination: result.pagination,
      stats: result.stats,
      tagFrequency: result.tagFrequency,
    });
  } catch (error) {
    next(error);
  }
};

const addTechnicianResponse = async (req, res, next) => {
  try {
    const review = await reviewService.addTechnicianResponse(req.userId, req.params.reviewId, req.body.text);
    return sendSuccess(res, 'Response added', review);
  } catch (error) {
    next(error);
  }
};

const moderateReview = async (req, res, next) => {
  try {
    const review = await reviewService.moderateReview(req.params.reviewId, req.body);
    return sendSuccess(res, 'Review moderated', review);
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview, createQRReview, getTechnicianReviews, addTechnicianResponse, moderateReview };
