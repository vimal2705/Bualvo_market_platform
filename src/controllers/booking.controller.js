const bookingService = require('../services/booking.service');
const { sendSuccess, sendCreated, sendPaginated } = require('../utils/response.util');

const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.userId, req.body, req.files || []);
    return sendCreated(res, 'Booking created successfully', booking);
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const booking = await bookingService.updateBookingStatus(
      req.userId,
      req.user.role,
      req.params.bookingId,
      req.body
    );
    return sendSuccess(res, `Booking ${req.body.status}`, booking);
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const result = await bookingService.getMyBookings(req.userId, req.user.role, req.query);
    return sendPaginated(res, 'Bookings fetched', result.data, result.pagination);
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await bookingService.getBookingById(req.userId, req.user.role, req.params.bookingId);
    return sendSuccess(res, 'Booking fetched', booking);
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, updateStatus, getMyBookings, getBookingById };
