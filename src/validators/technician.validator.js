const Joi = require('joi');
const { SERVICE_CATEGORIES } = require('../models/Technician');

const createProfileSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName: Joi.string().trim().min(2).max(50).required(),
  phone: Joi.string()
    .pattern(/^\+[1-9]\d{7,14}$/)
    .required(),
  email: Joi.string().email().lowercase().optional(),
  experienceYears: Joi.number().integer().min(0).max(50).default(0),
  serviceCategories: Joi.array()
    .items(Joi.string().valid(...SERVICE_CATEGORIES))
    .min(1)
    .required(),
  skills: Joi.array().items(Joi.string().trim().max(50)).max(20).default([]),
  languages: Joi.array().items(Joi.string().trim()).max(10).default(['English']),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().max(100).optional(),
  serviceRadius: Joi.number().min(1).max(200).default(10),
  bio: Joi.string().trim().max(1000).optional().allow(''),
  chargePerHour: Joi.number().min(0).optional().allow(null),
  workingHours: Joi.object({
    start: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .default('08:00'),
    end: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .default('20:00'),
    days: Joi.array()
      .items(Joi.string().valid('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'))
      .default(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
  }).optional(),
});

const updateProfileSchema = createProfileSchema.fork(
  ['firstName', 'lastName', 'phone', 'serviceCategories', 'city'],
  (schema) => schema.optional()
);

const updateAvailabilitySchema = Joi.object({
  isAvailable: Joi.boolean().required(),
});

module.exports = {
  createProfileSchema,
  updateProfileSchema,
  updateAvailabilitySchema,
};
