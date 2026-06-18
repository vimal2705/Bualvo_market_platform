const mongoose = require('mongoose');

const BOOKING_STATUSES = ['pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled'];

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      unique: true,
    },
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
    customerInfo: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true, lowercase: true },
    },
    issueDescription: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      maxlength: [2000, 'Issue description cannot exceed 2000 characters'],
    },
    serviceCategory: {
      type: String,
      required: [true, 'Service category is required'],
    },
    photos: [
      {
        url: { type: String },
        key: { type: String },
      },
    ],
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String },
      pincode: { type: String },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred date is required'],
    },
    preferredTimeSlot: {
      start: { type: String },
      end: { type: String },
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'pending',
    },
    statusHistory: [
      {
        status: { type: String, enum: BOOKING_STATUSES },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String },
      },
    ],
    estimatedCost: {
      type: Number,
      default: null,
    },
    finalCost: {
      type: Number,
      default: null,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    technicianNote: {
      type: String,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    isReviewed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'normal', 'high', 'urgent'],
      default: 'normal',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

bookingSchema.index({ technicianId: 1, status: 1 });
bookingSchema.index({ customerId: 1, status: 1 });
bookingSchema.index({ preferredDate: 1 });
bookingSchema.index({ createdAt: -1 });

bookingSchema.pre('save', function (next) {
  if (!this.bookingNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.bookingNumber = `BK-${timestamp}-${random}`;
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);
module.exports = { Booking, BOOKING_STATUSES };
