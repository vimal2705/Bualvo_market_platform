const { S3Client } = require('@aws-sdk/client-s3');
const logger = require('../utils/logger.util');

let r2Client = null;

const getR2Client = () => {
  if (r2Client) return r2Client;

  if (
    !process.env.R2_ACCOUNT_ID ||
    !process.env.R2_ACCESS_KEY_ID ||
    !process.env.R2_SECRET_ACCESS_KEY
  ) {
    logger.warn('Cloudflare R2 credentials not configured.');
    return null;
  }

  r2Client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });

  logger.info('Cloudflare R2 client initialized');
  return r2Client;
};

const R2_BUCKET = process.env.R2_BUCKET_NAME || 'bualvo-media';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || '';

const R2_FOLDERS = {
  PROFILE_PHOTOS: 'profile-photos',
  VERIFICATION_DOCS: 'verification-docs',
  PORTFOLIO_IMAGES: 'portfolio/images',
  PORTFOLIO_VIDEOS: 'portfolio/videos',
  REVIEW_PHOTOS: 'review-photos',
  BOOKING_PHOTOS: 'booking-photos',
  QR_CODES: 'qr-codes',
};

module.exports = { getR2Client, R2_BUCKET, R2_PUBLIC_URL, R2_FOLDERS };
