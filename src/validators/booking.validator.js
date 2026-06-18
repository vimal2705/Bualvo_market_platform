const Joi = require('joi');
const { SERVICE_CATEGORIES } = require('../models/Technician');

const createBookingSchema = Joi.object({
  technicianId: Joi.string().hex().length(24).required(),
  customerInfo: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    phone: Joi.string()
      .pattern(/^\+[1-9]\d{7,14}$/)
      .required(),
    email: Joi.string().email().lowercase().optional(),
  }).required(),
  issueDescription: Joi.string().trim().min(10).max(2000).required(),
  serviceCategory: Joi.string()
    .valid(...SERVICE_CATEGORIES)
    .required(),
  location: Joi.object({
    address: Joi.string().trim().min(5).max(500).required(),
    city: Joi.string().trim().min(2).max(100).required(),
    state: Joi.string().trim().max(100).optional(),
    pincode: Joi.string().trim().max(10).optional(),
    coordinates: Joi.object({
      lat: Joi.number().min(-90).max(90).optional(),
      lng: Joi.number().min(-180).max(180).optional(),
    }).optional(),
  }).required(),
  preferredDate: Joi.date().greater('now').required(),
  preferredTimeSlot: Joi.object({
    start: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .optional(),
    end: Joi.string()
      .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
      .optional(),
  }).optional(),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
});

const updateBookingStatusSchema = Joi.object({
  status: Joi.string().valid('accepted', 'rejected', 'in_progress', 'completed', 'cancelled').required(),
  note: Joi.string().trim().max(500).optional().allow(''),
  estimatedCost: Joi.number().min(0).optional().allow(null),
  finalCost: Joi.number().min(0).optional().allow(null),
  technicianNote: Joi.string().trim().max(500).optional().allow(''),
  rejectionReason: Joi.string().trim().max(500).optional().allow(''),
});

module.exports = { createBookingSchema, updateBookingStatusSchema };
