const verificationService = require('../services/verification.service');
const { sendSuccess, sendCreated, sendPaginated, sendNotFound } = require('../utils/response.util');
const { getPaginationParams } = require('../utils/pagination.util');

const getStatus = async (req, res, next) => {
  try {
    const verification = await verificationService.getVerificationStatus(req.userId);
    return sendSuccess(res, 'Verification status fetched', verification);
  } catch (error) {
    next(error);
  }
};

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return sendNotFound(res, 'No file uploaded');
    const result = await verificationService.uploadDocument(
      req.userId,
      req.params.docType,
      req.file.buffer,
      req.file.originalname
    );
    return sendSuccess(res, `${req.params.docType} uploaded successfully`, result);
  } catch (error) {
    next(error);
  }
};

const submitForReview = async (req, res, next) => {
  try {
    const result = await verificationService.submitForReview(req.userId);
    return sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

const getPendingVerifications = async (req, res, next) => {
  try {
    const { page, limit } = getPaginationParams(req.query);
    const result = await verificationService.getPendingVerifications({ page, limit });
    return sendPaginated(res, 'Pending verifications fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const approveVerification = async (req, res, next) => {
  try {
    const result = await verificationService.adminApprove(req.params.technicianId, req.userId);
    return sendSuccess(res, 'Verification approved', result);
  } catch (error) {
    next(error);
  }
};

const rejectVerification = async (req, res, next) => {
  try {
    const result = await verificationService.adminReject(
      req.params.technicianId,
      req.userId,
      req.body.reason
    );
    return sendSuccess(res, 'Verification rejected', result);
  } catch (error) {
    next(error);
  }
};

const suspendTechnician = async (req, res, next) => {
  try {
    const result = await verificationService.adminSuspend(
      req.params.technicianId,
      req.userId,
      req.body.reason
    );
    return sendSuccess(res, 'Technician suspended', result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStatus,
  uploadDocument,
  submitForReview,
  getPendingVerifications,
  approveVerification,
  rejectVerification,
  suspendTechnician,
};
