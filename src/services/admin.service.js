const userRepository = require('../repositories/user.repository');
const technicianRepository = require('../repositories/technician.repository');
const bookingRepository = require('../repositories/booking.repository');
const reviewRepository = require('../repositories/review.repository');
const auditLogRepository = require('../repositories/auditLog.repository');
const trustScoreService = require('./trustScore.service');
const { getPaginationParams } = require('../utils/pagination.util');

const getDashboardStats = async () => {
  const [
    totalUsers,
    totalTechnicians,
    technicianStats,
    bookingStats,
    recentBookings,
    leaderboard,
  ] = await Promise.all([
    userRepository.count({ isActive: true }),
    technicianRepository.count({}),
    technicianRepository.getAnalytics(),
    bookingRepository.getAdminDashboardStats(),
    bookingRepository.findWithPagination({}, { page: 1, limit: 5, sort: { createdAt: -1 } }),
    trustScoreService.getLeaderboard(5),
  ]);

  const bookingMap = {};
  let totalRevenue = 0;
  bookingStats.forEach(({ _id, count, revenue }) => {
    bookingMap[_id] = { count, revenue: revenue || 0 };
    totalRevenue += revenue || 0;
  });

  return {
    users: {
      total: totalUsers,
    },
    technicians: {
      total: totalTechnicians,
      approved: technicianStats[0]?.approved || 0,
      pending: technicianStats[0]?.pending || 0,
      suspended: technicianStats[0]?.suspended || 0,
      averageRating: parseFloat((technicianStats[0]?.avgRating || 0).toFixed(2)),
      averageTrustScore: parseFloat((technicianStats[0]?.avgTrustScore || 0).toFixed(2)),
    },
    bookings: bookingMap,
    revenue: { total: totalRevenue },
    recentBookings: recentBookings.data,
    topTechnicians: leaderboard,
  };
};

const getUsers = async (queryParams) => {
  const { page, limit } = getPaginationParams(queryParams);
  const filter = {};
  if (queryParams.role) filter.role = queryParams.role;
  if (queryParams.isActive !== undefined) filter.isActive = queryParams.isActive === 'true';
  return userRepository.findWithPagination(filter, { page, limit, sort: { createdAt: -1 } });
};

const toggleUserStatus = async (userId, isActive) => {
  const user = await userRepository.updateById(userId, { isActive });
  if (!user) throw new Error('User not found');
  return user;
};

const getTechnicians = async (queryParams) => {
  const { page, limit } = getPaginationParams(queryParams);
  const filter = {};
  if (queryParams.verificationStatus) filter.verificationStatus = queryParams.verificationStatus;
  if (queryParams.city) filter.city = { $regex: queryParams.city, $options: 'i' };
  return technicianRepository.findWithPagination(filter, {
    page,
    limit,
    sort: { createdAt: -1 },
    populate: { path: 'userId', select: 'email phone isActive' },
  });
};

const getBookings = async (queryParams) => {
  const { page, limit } = getPaginationParams(queryParams);
  const filter = {};
  if (queryParams.status) filter.status = queryParams.status;
  return bookingRepository.findWithPagination(filter, {
    page,
    limit,
    sort: { createdAt: -1 },
    populate: [
      { path: 'technicianId', select: 'firstName lastName phone' },
      { path: 'customerId', select: 'email phone' },
    ],
  });
};

const getFlaggedReviews = async (queryParams) => {
  const { page, limit } = getPaginationParams(queryParams);
  return reviewRepository.findFlaggedReviews({ page, limit });
};

const getAnalytics = async (startDate, endDate) => {
  const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  const [bookingTimeSeries, activityStats] = await Promise.all([
    bookingRepository.getBookingsTimeSeries(start, end),
    auditLogRepository.getActivityStats(start, end),
  ]);

  return { bookingTimeSeries, activityStats, dateRange: { start, end } };
};

const recalculateAllTrustScores = async () => {
  const technicians = await technicianRepository.find({});
  let updated = 0;
  for (const tech of technicians) {
    try {
      await trustScoreService.recalculate(tech._id);
      updated++;
    } catch (err) {
      // Continue processing others on individual failure
    }
  }
  return { message: `Recalculated trust scores for ${updated} technicians` };
};

module.exports = {
  getDashboardStats,
  getUsers,
  toggleUserStatus,
  getTechnicians,
  getBookings,
  getFlaggedReviews,
  getAnalytics,
  recalculateAllTrustScores,
};
