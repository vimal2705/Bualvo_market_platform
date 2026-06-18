const reviewRepository = require('../repositories/review.repository');
const technicianRepository = require('../repositories/technician.repository');
const bookingRepository = require('../repositories/booking.repository');
const qrTokenRepository = require('../repositories/qrToken.repository');
const { processAndUploadImage, R2_FOLDERS } = require('../utils/upload.util');
const trustScoreService = require('./trustScore.service');
const notificationService = require('./notification.service');

const createReview = async (customerId, reviewData, photoFiles = []) => {
  const { technicianId, bookingId, rating, comment, tags } = reviewData;

  const technician = await technicianRepository.findById(technicianId);
  if (!technician) throw new Error('Technician not found');

  if (bookingId) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) throw new Error('Booking not found');
    if (booking.customerId.toString() !== customerId.toString()) {
      throw new Error('Booking does not belong to you');
    }
    if (booking.status !== 'completed') {
      throw new Error('Can only review completed bookings');
    }
    if (booking.isReviewed) throw new Error('This booking has already been reviewed');
  }

  const duplicate = await reviewRepository.checkDuplicate(technicianId, customerId, bookingId);
  if (duplicate) throw new Error('You have already reviewed this technician for this booking');

  let photos = [];
  if (photoFiles.length > 0) {
    for (const file of photoFiles.slice(0, 5)) {
      const { url, key } = await processAndUploadImage(
        file.buffer,
        R2_FOLDERS.REVIEW_PHOTOS,
        file.originalname,
        customerId.toString()
      );
      photos.push({ url, key });
    }
  }

  const review = await reviewRepository.create({
    technicianId,
    customerId,
    bookingId: bookingId || null,
    rating,
    comment,
    tags,
    photos,
    isVerified: !!bookingId,
    source: bookingId ? 'booking' : 'direct',
  });

  if (bookingId) {
    await bookingRepository.updateById(bookingId, { isReviewed: true });
  }

  await _updateTechnicianStats(technicianId);
  await trustScoreService.recalculate(technicianId);

  await notificationService.createAndSend({
    userId: technician.userId,
    type: 'review_received',
    title: 'New Review Received',
    body: `You received a ${rating}-star review!`,
    data: { reviewId: review._id.toString(), rating },
    referenceId: review._id,
    referenceModel: 'Review',
  });

  return review;
};

const createQRReview = async (customerId, { token, rating, comment, tags }) => {
  const qrToken = await qrTokenRepository.findByToken(token);
  if (!qrToken) throw new Error('Invalid QR token');
  if (!qrToken.isValid()) throw new Error('QR token is expired or already used');

  const technician = await technicianRepository.findById(qrToken.technicianId);
  if (!technician) throw new Error('Technician not found');

  const review = await reviewRepository.create({
    technicianId: qrToken.technicianId,
    customerId,
    qrTokenId: qrToken._id,
    rating,
    comment,
    tags,
    isVerified: true,
    source: 'qr',
  });

  await qrTokenRepository.markAsUsed(qrToken._id, customerId, review._id);
  await _updateTechnicianStats(qrToken.technicianId);
  await trustScoreService.recalculate(qrToken.technicianId);

  return review;
};

const getTechnicianReviews = async (technicianId, options) => {
  const [reviews, stats, tagFrequency] = await Promise.all([
    reviewRepository.findByTechnicianId(technicianId, options),
    reviewRepository.getRatingStats(technicianId),
    reviewRepository.getTagFrequency(technicianId),
  ]);
  return { ...reviews, stats, tagFrequency };
};

const addTechnicianResponse = async (userId, reviewId, text) => {
  const technician = await technicianRepository.findByUserId(userId);
  if (!technician) throw new Error('Technician profile not found');

  const review = await reviewRepository.findOne({ _id: reviewId, technicianId: technician._id });
  if (!review) throw new Error('Review not found');
  if (review.technicianResponse?.text) throw new Error('Response already added');

  return reviewRepository.updateById(reviewId, {
    'technicianResponse.text': text,
    'technicianResponse.respondedAt': new Date(),
  });
};

const moderateReview = async (reviewId, { moderationStatus, adminNote }) => {
  const review = await reviewRepository.findById(reviewId);
  if (!review) throw new Error('Review not found');

  const updated = await reviewRepository.updateById(reviewId, {
    moderationStatus,
    adminNote,
    isVisible: moderationStatus === 'active',
  });

  if (moderationStatus !== 'active') {
    await _updateTechnicianStats(review.technicianId);
    await trustScoreService.recalculate(review.technicianId);
  }

  return updated;
};

const _updateTechnicianStats = async (technicianId) => {
  const stats = await reviewRepository.getRatingStats(technicianId);
  await technicianRepository.updateRatingStats(
    technicianId,
    parseFloat((stats.averageRating || 0).toFixed(2)),
    stats.totalReviews || 0
  );
};

module.exports = {
  createReview,
  createQRReview,
  getTechnicianReviews,
  addTechnicianResponse,
  moderateReview,
};
