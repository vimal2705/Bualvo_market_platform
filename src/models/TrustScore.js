const mongoose = require('mongoose');

const trustScoreSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: true,
      unique: true,
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    components: {
      ratingScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 30 },
        weighted: { type: Number, default: 0 },
      },
      reviewCountScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 20 },
        weighted: { type: Number, default: 0 },
      },
      verificationScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 25 },
        weighted: { type: Number, default: 0 },
      },
      responseRateScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 10 },
        weighted: { type: Number, default: 0 },
      },
      completionRateScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 10 },
        weighted: { type: Number, default: 0 },
      },
      repeatCustomerScore: {
        value: { type: Number, default: 0 },
        weight: { type: Number, default: 5 },
        weighted: { type: Number, default: 0 },
      },
    },
    rawMetrics: {
      averageRating: { type: Number, default: 0 },
      totalReviews: { type: Number, default: 0 },
      verificationStatus: { type: String, default: 'pending' },
      responseRate: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
      repeatCustomerCount: { type: Number, default: 0 },
      totalBookings: { type: Number, default: 0 },
    },
    lastCalculatedAt: {
      type: Date,
      default: Date.now,
    },
    history: [
      {
        score: { type: Number },
        calculatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

trustScoreSchema.index({ totalScore: -1 });

const TrustScore = mongoose.model('TrustScore', trustScoreSchema);
module.exports = TrustScore;
