const mongoose = require('mongoose');

const portfolioItemSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: true,
    },
    type: {
      type: String,
      enum: ['image', 'video'],
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    key: {
      type: String,
      required: true,
    },
    thumbnailUrl: {
      type: String,
      default: null,
    },
    thumbnailKey: {
      type: String,
      default: null,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: null,
    },
    size: {
      type: Number,
      default: 0,
    },
    mimeType: {
      type: String,
      default: null,
    },
    duration: {
      type: Number,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

portfolioItemSchema.index({ technicianId: 1, isActive: 1, type: 1 });
portfolioItemSchema.index({ technicianId: 1, order: 1 });

const Portfolio = mongoose.model('Portfolio', portfolioItemSchema);
module.exports = Portfolio;
