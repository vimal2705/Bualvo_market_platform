const qrcode = require('qrcode');
const qrTokenRepository = require('../repositories/qrToken.repository');
const technicianRepository = require('../repositories/technician.repository');
const { uploadToR2, R2_FOLDERS, generateFileKey } = require('../utils/upload.util');
const logger = require('../utils/logger.util');

const QR_TOKEN_EXPIRY_HOURS = parseInt(process.env.QR_TOKEN_EXPIRY_HOURS || '72');

const generateQRToken = async (userId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  await qrTokenRepository.deactivateAllForTechnician(technician._id);

  const token = qrTokenRepository.model.generateToken
    ? qrTokenRepository.model.generateToken()
    : require('crypto').randomBytes(32).toString('hex');

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + QR_TOKEN_EXPIRY_HOURS);

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const reviewUrl = `${frontendUrl}/review/${token}`;

  let qrCodeUrl = null;
  let qrCodeKey = null;

  try {
    const qrBuffer = await qrcode.toBuffer(reviewUrl, {
      type: 'png',
      width: 400,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    });

    qrCodeKey = generateFileKey(R2_FOLDERS.QR_CODES, 'qr.png', userId.toString());
    qrCodeUrl = await uploadToR2(qrBuffer, qrCodeKey, 'image/png');
  } catch (err) {
    logger.warn(`QR code upload failed: ${err.message}. Serving data URL fallback.`);
    qrCodeUrl = await qrcode.toDataURL(reviewUrl);
  }

  const qrToken = await qrTokenRepository.create({
    technicianId: technician._id,
    token,
    qrCodeUrl,
    qrCodeKey,
    reviewUrl,
    expiresAt,
  });

  return {
    token: qrToken.token,
    qrCodeUrl: qrToken.qrCodeUrl,
    reviewUrl: qrToken.reviewUrl,
    expiresAt: qrToken.expiresAt,
  };
};

const validateToken = async (token) => {
  const qrToken = await qrTokenRepository.findByToken(token);
  if (!qrToken) return { valid: false, reason: 'Invalid token' };

  await qrTokenRepository.incrementScan(qrToken._id);

  if (!qrToken.isValid()) {
    if (qrToken.isUsed) return { valid: false, reason: 'This QR code has already been used' };
    if (qrToken.isExpired()) return { valid: false, reason: 'This QR code has expired' };
    return { valid: false, reason: 'Invalid QR code' };
  }

  const technician = await technicianRepository.findPublicProfile(qrToken.technicianId);

  return {
    valid: true,
    technicianId: qrToken.technicianId,
    technician,
    expiresAt: qrToken.expiresAt,
  };
};

const getActiveToken = async (userId) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');
  return qrTokenRepository.findActiveByTechnician(technician._id);
};

module.exports = { generateQRToken, validateToken, getActiveToken };
