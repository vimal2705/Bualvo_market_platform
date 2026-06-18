const multer = require('multer');
const { sendError } = require('../utils/response.util');

const ALLOWED_IMAGE_MIMETYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_MIMETYPES = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];

const imageFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_MIMETYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid image type. Allowed: ${ALLOWED_IMAGE_MIMETYPES.join(', ')}`), false);
  }
};

const imageVideoFilter = (req, file, cb) => {
  const allowed = [...ALLOWED_IMAGE_MIMETYPES, ...ALLOWED_VIDEO_MIMETYPES];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed: ${allowed.join(', ')}`), false);
  }
};

const memoryStorage = multer.memoryStorage();

const uploadSingleImage = multer({
  storage: memoryStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

const uploadMultipleImages = multer({
  storage: memoryStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
});

const uploadPortfolioMedia = multer({
  storage: memoryStorage,
  fileFilter: imageVideoFilter,
  limits: { fileSize: 100 * 1024 * 1024, files: 5 },
});

const uploadVerificationDocs = multer({
  storage: memoryStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 3 },
});

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'File too large. Please upload a smaller file.', 400);
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return sendError(res, 'Too many files. Reduce the number of files.', 400);
    }
    return sendError(res, err.message, 400);
  }
  if (err && err.message) {
    return sendError(res, err.message, 400);
  }
  next(err);
};

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  uploadPortfolioMedia,
  uploadVerificationDocs,
  handleMulterError,
};
