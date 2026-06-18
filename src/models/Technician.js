const mongoose = require('mongoose');

const SERVICE_CATEGORIES = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'Painter',
  'AC Repair',
  'Appliance Repair',
  'Pest Control',
  'Cleaning',
  'CCTV & Security',
  'Network & IT',
  'Welder',
  'Mason',
  'Tile Work',
  'Roofing',
  'Other',
];

const technicianSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    profilePhoto: {
      url: { type: String, default: null },
      key: { type: String, default: null },
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    experienceYears: {
      type: Number,
      min: [0, 'Experience years cannot be negative'],
      max: [50, 'Experience years cannot exceed 50'],
      default: 0,
    },
    serviceCategories: {
      type: [String],
      enum: SERVICE_CATEGORIES,
      required: [true, 'At least one service category is required'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one service category is required',
      },
    },
    skills: {
      type: [String],
      default: [],
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    serviceRadius: {
      type: Number,
      default: 10,
      min: [1, 'Service radius must be at least 1 km'],
      max: [200, 'Service radius cannot exceed 200 km'],
    },
    bio: {
      type: String,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'submitted', 'approved', 'rejected', 'suspended'],
      default: 'pending',
    },
    trustScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: null,
    },
    responseRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completionRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    totalBookings: {
      type: Number,
      default: 0,
    },
    completedBookings: {
      type: Number,
      default: 0,
    },
    repeatCustomers: {
      type: Number,
      default: 0,
    },
    workingHours: {
      start: { type: String, default: '08:00' },
      end: { type: String, default: '20:00' },
      days: {
        type: [String],
        enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
    },
    chargePerHour: {
      type: Number,
      default: null,
    },
    profileCompleteness: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

technicianSchema.index({ city: 1 });
technicianSchema.index({ serviceCategories: 1 });
technicianSchema.index({ verificationStatus: 1 });
technicianSchema.index({ trustScore: -1 });
technicianSchema.index({ averageRating: -1 });
technicianSchema.index({ isAvailable: 1 });
technicianSchema.index({ isOnline: 1 });

technicianSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

technicianSchema.methods.calculateProfileCompleteness = function () {
  const fields = [
    'firstName',
    'lastName',
    'phone',
    'email',
    'experienceYears',
    'serviceCategories',
    'skills',
    'city',
    'bio',
    'chargePerHour',
  ];
  const filled = fields.filter((f) => {
    const val = this[f];
    if (Array.isArray(val)) return val.length > 0;
    return val !== null && val !== undefined && val !== '';
  });
  const photoBonus = this.profilePhoto?.url ? 1 : 0;
  return Math.round(((filled.length + photoBonus) / (fields.length + 1)) * 100);
};

const Technician = mongoose.model('Technician', technicianSchema);

module.exports = { Technician, SERVICE_CATEGORIES };
