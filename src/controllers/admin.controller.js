const adminService = require('../services/admin.service');
const trustScoreService = require('../services/trustScore.service');
const { sendSuccess, sendPaginated } = require('../utils/response.util');

const getDashboard = async (req, res, next) => {
  try {
    const stats = await adminService.getDashboardStats();
    return sendSuccess(res, 'Dashboard data fetched', stats);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const result = await adminService.getUsers(req.query);
    return sendPaginated(res, 'Users fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await adminService.toggleUserStatus(req.params.userId, isActive);
    return sendSuccess(res, `User ${isActive ? 'activated' : 'deactivated'}`, user);
  } catch (error) {
    next(error);
  }
};

const getTechnicians = async (req, res, next) => {
  try {
    const result = await adminService.getTechnicians(req.query);
    return sendPaginated(res, 'Technicians fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req, res, next) => {
  try {
    const result = await adminService.getBookings(req.query);
    return sendPaginated(res, 'Bookings fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getFlaggedReviews = async (req, res, next) => {
  try {
    const result = await adminService.getFlaggedReviews(req.query);
    return sendPaginated(res, 'Flagged reviews fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const analytics = await adminService.getAnalytics(startDate, endDate);
    return sendSuccess(res, 'Analytics fetched', analytics);
  } catch (error) {
    next(error);
  }
};

const getTrustLeaderboard = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await trustScoreService.getLeaderboard(limit);
    return sendSuccess(res, 'Trust leaderboard', leaderboard);
  } catch (error) {
    next(error);
  }
};

const recalculateTrustScores = async (req, res, next) => {
  try {
    const result = await adminService.recalculateAllTrustScores();
    return sendSuccess(res, result.message);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  toggleUserStatus,
  getTechnicians,
  getBookings,
  getFlaggedReviews,
  getAnalytics,
  getTrustLeaderboard,
  recalculateTrustScores,
};
