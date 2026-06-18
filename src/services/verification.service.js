const verificationRepository = require('../repositories/verification.repository');
const technicianRepository = require('../repositories/technician.repository');
const { processAndUploadImage, deleteFromR2, R2_FOLDERS } = require('../utils/upload.util');
const notificationService = require('./notification.service');
const logger = require('../utils/logger.util');

const getVerificationStatus = async (userId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  let verification = await verificationRepository.findByTechnicianId(technician._id);
  if (!verification) {
    verification = await verificationRepository.create({
      technicianId: technician._id,
      userId,
    });
  }
  return verification;
};

const uploadDocument = async (userId, docType, fileBuffer, originalName) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const verification = await verificationRepository.findByTechnicianId(technician._id);
  if (!verification) throw new Error('Verification record not found');

  if (['approved', 'suspended'].includes(verification.status)) {
    throw new Error(`Cannot upload documents when status is ${verification.status}`);
  }

  const docTypes = {
    aadhaar: 'aadhaarImage',
    selfie: 'selfieImage',
    certificate: 'businessCertificate',
  };

  if (!docTypes[docType]) throw new Error('Invalid document type');

  const fieldName = docTypes[docType];
  if (verification[fieldName]?.key) {
    await deleteFromR2(verification[fieldName].key);
  }

  const { url, key } = await processAndUploadImage(
    fileBuffer,
    R2_FOLDERS.VERIFICATION_DOCS,
    originalName,
    userId.toString(),
    { width: 1200, quality: 90 }
  );

  await verificationRepository.updateOne(
    { technicianId: technician._id },
    {
      [`${fieldName}.url`]: url,
      [`${fieldName}.key`]: key,
      [`${fieldName}.uploadedAt`]: new Date(),
    }
  );

  return { url, key, docType };
};

const submitForReview = async (userId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const verification = await verificationRepository.findByTechnicianId(technician._id);
  if (!verification) throw new Error('Verification record not found');

  if (!verification.aadhaarImage?.url || !verification.selfieImage?.url) {
    throw new Error('Aadhaar image and selfie are required before submission');
  }

  if (['submitted', 'approved', 'under_review'].includes(verification.status)) {
    throw new Error(`Verification is already ${verification.status}`);
  }

  await verificationRepository.markAsSubmitted(technician._id);
  await technicianRepository.updateById(technician._id, { verificationStatus: 'submitted' });

  await notificationService.notifyAdmins({
    type: 'system',
    title: 'New Verification Request',
    body: `${technician.firstName} ${technician.lastName} submitted verification documents`,
    data: { technicianId: technician._id.toString() },
  });

  return { message: 'Documents submitted for review' };
};

const adminApprove = async (technicianId, adminId) => {
  return _changeVerificationStatus(technicianId, adminId, 'approved');
};

const adminReject = async (technicianId, adminId, reason) => {
  if (!reason) throw new Error('Rejection reason is required');
  return _changeVerificationStatus(technicianId, adminId, 'rejected', reason);
};

const adminSuspend = async (technicianId, adminId, reason) => {
  if (!reason) throw new Error('Suspension reason is required');
  return _changeVerificationStatus(technicianId, adminId, 'suspended', reason);
};

const _changeVerificationStatus = async (technicianId, adminId, status, reason = null) => {
  const technician = await technicianRepository.findById(technicianId);
  if (!technician) throw new Error('Technician not found');

  await verificationRepository.updateStatus(technicianId, status, adminId, reason);
  await technicianRepository.updateById(technicianId, { verificationStatus: status });

  const notificationMessages = {
    approved: { title: 'Verification Approved!', body: 'Your profile has been verified. You can now receive bookings.' },
    rejected: { title: 'Verification Rejected', body: `Your verification was rejected. Reason: ${reason}` },
    suspended: { title: 'Account Suspended', body: `Your account has been suspended. Reason: ${reason}` },
  };

  const msg = notificationMessages[status];
  if (msg) {
    await notificationService.createAndSend({
      userId: technician.userId,
      type: `verification_${status}`,
      ...msg,
      data: { technicianId: technicianId.toString(), reason },
      referenceId: technicianId,
      referenceModel: 'TechnicianVerification',
    });
  }

  return { message: `Verification ${status} successfully`, technicianId };
};

const getPendingVerifications = async (options) => {
  return verificationRepository.findPendingReviews(options);
};

module.exports = {
  getVerificationStatus,
  uploadDocument,
  submitForReview,
  adminApprove,
  adminReject,
  adminSuspend,
  getPendingVerifications,
};
