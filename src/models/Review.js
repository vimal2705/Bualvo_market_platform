const mongoose = require('mongoose');

const REVIEW_TAGS = [
  'On Time',
  'Professional',
  'Honest Pricing',
  'Clean Work',
  'Good Communication',
  'Skilled',
  'Friendly',
  'Fast Service',
];

const reviewSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: [true, 'Technician ID is required'],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required'],
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    qrTokenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QRToken',
      default: null,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
      default: '',
    },
    tags: {
      type: [String],
      enum: REVIEW_TAGS,
      default: [],
    },
    photos: [
      {
        url: { type: String },
        key: { type: String },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ['booking', 'qr', 'direct'],
      default: 'direct',
    },
    adminNote: {
      type: String,
      default: null,
    },
    moderationStatus: {
      type: String,
      enum: ['active', 'flagged', 'removed'],
      default: 'active',
    },
    technicianResponse: {
      text: { type: String, default: null },
      respondedAt: { type: Date, default: null },
    },
    helpfulCount: {
      type: Number,
      default: 0,
    },
    reportCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ technicianId: 1, isVisible: 1 });
reviewSchema.index({ customerId: 1 });
reviewSchema.index({ bookingId: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ moderationStatus: 1 });

reviewSchema.index({ technicianId: 1, customerId: 1, bookingId: 1 }, { unique: true, sparse: true });

const Review = mongoose.model('Review', reviewSchema);
module.exports = { Review, REVIEW_TAGS };
