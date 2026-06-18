const mongoose = require('mongoose');
const crypto = require('crypto');

const qrTokenSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    qrCodeUrl: {
      type: String,
      default: null,
    },
    qrCodeKey: {
      type: String,
      default: null,
    },
    reviewUrl: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    usedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    scanCount: {
      type: Number,
      default: 0,
    },
    lastScannedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

qrTokenSchema.index({ technicianId: 1 });
qrTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
qrTokenSchema.index({ isActive: 1, isUsed: 1 });

qrTokenSchema.statics.generateToken = function () {
  return crypto.randomBytes(32).toString('hex');
};

qrTokenSchema.methods.isExpired = function () {
  return new Date() > this.expiresAt;
};

qrTokenSchema.methods.isValid = function () {
  return this.isActive && !this.isUsed && !this.isExpired();
};

const QRToken = mongoose.model('QRToken', qrTokenSchema);
module.exports = QRToken;
