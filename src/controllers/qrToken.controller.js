const qrTokenService = require('../services/qrToken.service');
const { sendSuccess, sendCreated } = require('../utils/response.util');

const generateQRToken = async (req, res, next) => {
  try {
    const result = await qrTokenService.generateQRToken(req.userId);
    return sendCreated(res, 'QR token generated', result);
  } catch (error) {
    next(error);
  }
};

const validateToken = async (req, res, next) => {
  try {
    const result = await qrTokenService.validateToken(req.params.token);
    if (!result.valid) {
      return res.status(400).json({ success: false, message: result.reason });
    }
    return sendSuccess(res, 'Valid QR token', {
      technicianId: result.technicianId,
      technician: result.technician,
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    next(error);
  }
};

const getActiveToken = async (req, res, next) => {
  try {
    const token = await qrTokenService.getActiveToken(req.userId);
    return sendSuccess(res, 'Active QR token', token);
  } catch (error) {
    next(error);
  }
};

module.exports = { generateQRToken, validateToken, getActiveToken };
