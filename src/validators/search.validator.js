const Joi = require('joi');
const { SERVICE_CATEGORIES } = require('../models/Technician');

const searchTechnicianSchema = Joi.object({
  lat: Joi.number().min(-90).max(90).optional(),
  lng: Joi.number().min(-180).max(180).optional(),
  distance: Joi.number().min(1).max(200).default(20),
  category: Joi.string()
    .valid(...SERVICE_CATEGORIES)
    .optional(),
  city: Joi.string().trim().max(100).optional(),
  minRating: Joi.number().min(0).max(5).optional(),
  minTrustScore: Joi.number().min(0).max(100).optional(),
  isAvailable: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string()
    .valid('trustScore', '-trustScore', 'averageRating', '-averageRating', 'distance')
    .default('-trustScore'),
}).and('lat', 'lng');

module.exports = { searchTechnicianSchema };
