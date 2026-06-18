const Joi = require('joi');
const { REVIEW_TAGS } = require('../models/Review');

const createReviewSchema = Joi.object({
  technicianId: Joi.string().hex().length(24).required(),
  bookingId: Joi.string().hex().length(24).optional().allow(null),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(1000).optional().allow(''),
  tags: Joi.array().items(Joi.string().valid(...REVIEW_TAGS)).max(5).default([]),
});

const createQRReviewSchema = Joi.object({
  token: Joi.string().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().trim().max(1000).optional().allow(''),
  tags: Joi.array().items(Joi.string().valid(...REVIEW_TAGS)).max(5).default([]),
});

const technicianResponseSchema = Joi.object({
  text: Joi.string().trim().min(10).max(500).required(),
});

const moderateReviewSchema = Joi.object({
  moderationStatus: Joi.string().valid('active', 'flagged', 'removed').required(),
  adminNote: Joi.string().trim().max(500).optional(),
});

module.exports = {
  createReviewSchema,
  createQRReviewSchema,
  technicianResponseSchema,
  moderateReviewSchema,
};
