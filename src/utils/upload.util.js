const { PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const sharp = require('sharp');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getR2Client, R2_BUCKET, R2_PUBLIC_URL, R2_FOLDERS } = require('../config/cloudflare');
const logger = require('./logger.util');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

const generateFileKey = (folder, originalName, userId = null) => {
  const ext = path.extname(originalName).toLowerCase();
  const uid = userId ? `${userId}/` : '';
  return `${folder}/${uid}${uuidv4()}${ext}`;
};

const getPublicUrl = (key) => {
  return `${R2_PUBLIC_URL}/${key}`;
};

const uploadToR2 = async (buffer, key, mimeType, metadata = {}) => {
  const client = getR2Client();
  if (!client) throw new Error('R2 storage not configured');

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimeType,
    Metadata: metadata,
    CacheControl: 'public, max-age=31536000',
  });

  await client.send(command);
  return getPublicUrl(key);
};

const deleteFromR2 = async (key) => {
  const client = getR2Client();
  if (!client) return;

  try {
    const command = new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: key });
    await client.send(command);
    logger.info(`Deleted R2 object: ${key}`);
  } catch (error) {
    logger.error(`Failed to delete R2 object ${key}: ${error.message}`);
  }
};

const processAndUploadImage = async (fileBuffer, folder, originalName, userId = null, options = {}) => {
  const {
    width = 800,
    height = null,
    quality = 85,
    format = 'webp',
    generateThumbnail = false,
  } = options;

  let processedBuffer = await sharp(fileBuffer)
    .resize(width, height, { fit: 'inside', withoutEnlargement: true })
    [format]({ quality })
    .toBuffer();

  const key = generateFileKey(folder, `image.${format}`, userId);
  const mimeType = `image/${format}`;
  const url = await uploadToR2(processedBuffer, key, mimeType);

  let thumbnailUrl = null;
  let thumbnailKey = null;

  if (generateThumbnail) {
    const thumbBuffer = await sharp(fileBuffer)
      .resize(200, 200, { fit: 'cover' })
      [format]({ quality: 70 })
      .toBuffer();

    thumbnailKey = generateFileKey(`${folder}/thumbnails`, `thumb.${format}`, userId);
    thumbnailUrl = await uploadToR2(thumbBuffer, thumbnailKey, mimeType);
  }

  return { url, key, thumbnailUrl, thumbnailKey, size: processedBuffer.length };
};

const uploadVideo = async (fileBuffer, originalName, userId = null) => {
  const key = generateFileKey(R2_FOLDERS.PORTFOLIO_VIDEOS, originalName, userId);
  const mimeType = 'video/mp4';
  const url = await uploadToR2(fileBuffer, key, mimeType);
  return { url, key, size: fileBuffer.length };
};

const validateFile = (file, type = 'image') => {
  if (!file) return { valid: false, reason: 'No file provided' };

  const allowedTypes = type === 'image' ? ALLOWED_IMAGE_TYPES : ALLOWED_VIDEO_TYPES;
  const maxSize = type === 'image' ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE;

  if (!allowedTypes.includes(file.mimetype)) {
    return { valid: false, reason: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` };
  }
  if (file.size > maxSize) {
    return { valid: false, reason: `File too large. Max: ${maxSize / (1024 * 1024)}MB` };
  }
  return { valid: true };
};

module.exports = {
  generateFileKey,
  getPublicUrl,
  uploadToR2,
  deleteFromR2,
  processAndUploadImage,
  uploadVideo,
  validateFile,
  R2_FOLDERS,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
};
