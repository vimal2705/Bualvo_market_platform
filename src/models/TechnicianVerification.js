const mongoose = require('mongoose');

const verificationSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Technician',
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    aadhaarImage: {
      url: { type: String, default: null },
      key: { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },
    selfieImage: {
      url: { type: String, default: null },
      key: { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },
    businessCertificate: {
      url: { type: String, default: null },
      key: { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'under_review', 'approved', 'rejected', 'suspended'],
      default: 'pending',
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    suspensionReason: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    history: [
      {
        status: { type: String },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reason: { type: String },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

verificationSchema.index({ status: 1 });
verificationSchema.index({ submittedAt: -1 });

const TechnicianVerification = mongoose.model('TechnicianVerification', verificationSchema);
module.exports = TechnicianVerification;
