const trustScoreRepository = require('../repositories/trustScore.repository');
const technicianRepository = require('../repositories/technician.repository');
const reviewRepository = require('../repositories/review.repository');
const logger = require('../utils/logger.util');

const WEIGHTS = {
  rating: parseInt(process.env.TRUST_WEIGHT_RATING || '30'),
  reviewCount: parseInt(process.env.TRUST_WEIGHT_REVIEWS || '20'),
  verification: parseInt(process.env.TRUST_WEIGHT_VERIFICATION || '25'),
  responseRate: parseInt(process.env.TRUST_WEIGHT_RESPONSE_RATE || '10'),
  completionRate: parseInt(process.env.TRUST_WEIGHT_COMPLETION || '10'),
  repeatCustomer: parseInt(process.env.TRUST_WEIGHT_REPEAT || '5'),
};

const calcRatingScore = (avg) => {
  if (!avg || avg === 0) return 0;
  return Math.min(100, (avg / 5) * 100);
};

const calcReviewCountScore = (count) => {
  if (!count) return 0;
  if (count >= 50) return 100;
  if (count >= 20) return 80;
  if (count >= 10) return 60;
  if (count >= 5) return 40;
  if (count >= 1) return 20;
  return 0;
};

const calcVerificationScore = (status) => {
  const scores = { approved: 100, under_review: 50, submitted: 30, pending: 0, rejected: 0, suspended: 0 };
  return scores[status] || 0;
};

const calcRateScore = (rate) => Math.min(100, rate || 0);

const calcRepeatCustomerScore = (repeatCount, totalReviews) => {
  if (!totalReviews || totalReviews === 0) return 0;
  const ratio = (repeatCount / totalReviews) * 100;
  return Math.min(100, ratio);
};

const initializeScore = async (technicianId) => {
  return trustScoreRepository.upsertScore(technicianId, {
    totalScore: 0,
    components: {},
    rawMetrics: {},
  });
};

const recalculate = async (technicianId) => {
  try {
    const [technician, ratingStats, repeatCustomers] = await Promise.all([
      technicianRepository.findById(technicianId),
      reviewRepository.getRatingStats(technicianId),
      reviewRepository.countRepeatCustomers(technicianId),
    ]);

    if (!technician) return null;

    const rawMetrics = {
      averageRating: ratingStats.averageRating || 0,
      totalReviews: ratingStats.totalReviews || 0,
      verificationStatus: technician.verificationStatus,
      responseRate: technician.responseRate || 0,
      completionRate: technician.completionRate || 0,
      repeatCustomerCount: repeatCustomers,
      totalBookings: technician.totalBookings || 0,
    };

    const scores = {
      ratingScore: calcRatingScore(rawMetrics.averageRating),
      reviewCountScore: calcReviewCountScore(rawMetrics.totalReviews),
      verificationScore: calcVerificationScore(rawMetrics.verificationStatus),
      responseRateScore: calcRateScore(rawMetrics.responseRate),
      completionRateScore: calcRateScore(rawMetrics.completionRate),
      repeatCustomerScore: calcRepeatCustomerScore(rawMetrics.repeatCustomerCount, rawMetrics.totalReviews),
    };

    const components = {
      ratingScore: { value: scores.ratingScore, weight: WEIGHTS.rating, weighted: (scores.ratingScore * WEIGHTS.rating) / 100 },
      reviewCountScore: { value: scores.reviewCountScore, weight: WEIGHTS.reviewCount, weighted: (scores.reviewCountScore * WEIGHTS.reviewCount) / 100 },
      verificationScore: { value: scores.verificationScore, weight: WEIGHTS.verification, weighted: (scores.verificationScore * WEIGHTS.verification) / 100 },
      responseRateScore: { value: scores.responseRateScore, weight: WEIGHTS.responseRate, weighted: (scores.responseRateScore * WEIGHTS.responseRate) / 100 },
      completionRateScore: { value: scores.completionRateScore, weight: WEIGHTS.completionRate, weighted: (scores.completionRateScore * WEIGHTS.completionRate) / 100 },
      repeatCustomerScore: { value: scores.repeatCustomerScore, weight: WEIGHTS.repeatCustomer, weighted: (scores.repeatCustomerScore * WEIGHTS.repeatCustomer) / 100 },
    };

    const totalScore = Math.round(
      Object.values(components).reduce((sum, c) => sum + c.weighted, 0)
    );

    const scoreData = { totalScore, components, rawMetrics };
    const saved = await trustScoreRepository.upsertScore(technicianId, scoreData);

    await technicianRepository.updateTrustScore(technicianId, totalScore);

    return saved;
  } catch (error) {
    logger.error(`Trust score calculation failed for ${technicianId}: ${error.message}`);
    throw error;
  }
};

const getScore = async (technicianId) => {
  return trustScoreRepository.findByTechnicianId(technicianId);
};

const getLeaderboard = async (limit = 10) => {
  return trustScoreRepository.getLeaderboard(limit);
};

module.exports = { initializeScore, recalculate, getScore, getLeaderboard };
