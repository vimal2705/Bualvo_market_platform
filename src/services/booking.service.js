const bookingRepository = require('../repositories/booking.repository');
const technicianRepository = require('../repositories/technician.repository');
const { processAndUploadImage, R2_FOLDERS } = require('../utils/upload.util');
const notificationService = require('./notification.service');
const trustScoreService = require('./trustScore.service');
const { getPaginationParams } = require('../utils/pagination.util');

const createBooking = async (customerId, bookingData, photoFiles = []) => {
  const { technicianId } = bookingData;

  const technician = await technicianRepository.findById(technicianId);
  if (!technician) throw new Error('Technician not found');
  if (technician.verificationStatus !== 'approved') {
    throw new Error('Technician is not available for bookings');
  }

  let photos = [];
  if (photoFiles.length > 0) {
    for (const file of photoFiles.slice(0, 5)) {
      const { url, key } = await processAndUploadImage(
        file.buffer,
        R2_FOLDERS.BOOKING_PHOTOS,
        file.originalname,
        customerId.toString()
      );
      photos.push({ url, key });
    }
  }

  const booking = await bookingRepository.create({
    ...bookingData,
    customerId,
    photos,
    statusHistory: [{ status: 'pending', changedBy: customerId, changedAt: new Date() }],
  });

  await technicianRepository.incrementBookingCount(technicianId);

  await notificationService.createAndSend({
    userId: technician.userId,
    type: 'booking_request',
    title: 'New Booking Request',
    body: `${bookingData.customerInfo.name} needs ${bookingData.serviceCategory} service`,
    data: {
      bookingId: booking._id.toString(),
      bookingNumber: booking.bookingNumber,
      customerName: bookingData.customerInfo.name,
    },
    referenceId: booking._id,
    referenceModel: 'Booking',
  });

  return booking;
};

const updateBookingStatus = async (userId, userRole, bookingId, { status, note, estimatedCost, finalCost, technicianNote, rejectionReason }) => {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) throw new Error('Booking not found');

  const allowedTransitions = {
    technician: {
      pending: ['accepted', 'rejected'],
      accepted: ['in_progress', 'rejected'],
      in_progress: ['completed'],
    },
    customer: {
      pending: ['cancelled'],
      accepted: ['cancelled'],
    },
    admin: {
      pending: ['accepted', 'rejected', 'cancelled'],
      accepted: ['in_progress', 'rejected', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
    },
  };

  if (userRole === 'technician') {
    const technician = await technicianRepository.findByUserId(userId);
    if (!technician || booking.technicianId.toString() !== technician._id.toString()) {
      throw new Error('Unauthorized');
    }
  } else if (userRole === 'customer') {
    if (booking.customerId.toString() !== userId.toString()) {
      throw new Error('Unauthorized');
    }
  }

  const allowed = allowedTransitions[userRole]?.[booking.status] || [];
  if (!allowed.includes(status)) {
    throw new Error(`Cannot change status from ${booking.status} to ${status}`);
  }

  const updates = { status };
  if (note) updates.technicianNote = note;
  if (estimatedCost !== undefined) updates.estimatedCost = estimatedCost;
  if (finalCost !== undefined) updates.finalCost = finalCost;
  if (technicianNote) updates.technicianNote = technicianNote;
  if (rejectionReason) updates.rejectionReason = rejectionReason;
  if (status === 'completed') updates.completedAt = new Date();
  if (status === 'accepted') updates.acceptedAt = new Date();

  const updatedBooking = await bookingRepository.updateStatus(bookingId, status, userId, note);

  if (status === 'completed') {
    const technician = await technicianRepository.findById(booking.technicianId);
    await technicianRepository.incrementCompletedBookings(booking.technicianId);
    await _updateCompletionRate(booking.technicianId);
    await trustScoreService.recalculate(booking.technicianId);
  }

  const notifMap = {
    accepted: { type: 'booking_accepted', title: 'Booking Accepted!', body: `Your booking ${booking.bookingNumber} has been accepted` },
    rejected: { type: 'booking_rejected', title: 'Booking Rejected', body: `Your booking ${booking.bookingNumber} was rejected` },
    completed: { type: 'booking_completed', title: 'Booking Completed', body: `Booking ${booking.bookingNumber} has been marked as complete` },
    cancelled: { type: 'booking_cancelled', title: 'Booking Cancelled', body: `Booking ${booking.bookingNumber} has been cancelled` },
  };

  if (notifMap[status]) {
    const notifyUserId = ['accepted', 'rejected', 'completed'].includes(status)
      ? booking.customerId
      : booking.technicianId;

    await notificationService.createAndSend({
      userId: notifyUserId,
      ...notifMap[status],
      data: { bookingId: booking._id.toString(), bookingNumber: booking.bookingNumber },
      referenceId: booking._id,
      referenceModel: 'Booking',
    });
  }

  return updatedBooking;
};

const getMyBookings = async (userId, role, queryParams) => {
  const { page, limit } = getPaginationParams(queryParams);
  const filter = role === 'technician' ? 'technicianId' : 'customerId';

  let entityId = userId;
  if (role === 'technician') {
    const technician = await technicianRepository.findByUserId(userId);
    if (!technician) return { data: [], pagination: { total: 0 } };
    entityId = technician._id;
  }

  if (role === 'technician') {
    return bookingRepository.findByTechnicianId(entityId, { page, limit });
  }
  return bookingRepository.findByCustomerId(userId, { page, limit });
};

const getBookingById = async (userId, role, bookingId) => {
  const booking = await bookingRepository.findById(bookingId);
  if (!booking) throw new Error('Booking not found');

  if (role === 'admin') return booking;

  if (role === 'customer' && booking.customerId.toString() === userId.toString()) return booking;

  if (role === 'technician') {
    const technician = await technicianRepository.findByUserId(userId);
    if (technician && booking.technicianId.toString() === technician._id.toString()) return booking;
  }

  throw new Error('Unauthorized');
};

const _updateCompletionRate = async (technicianId) => {
  const technician = await technicianRepository.findById(technicianId);
  if (!technician || !technician.totalBookings) return;

  const rate = Math.round((technician.completedBookings / technician.totalBookings) * 100);
  await technicianRepository.updateById(technicianId, { completionRate: rate });
};

module.exports = { createBooking, updateBookingStatus, getMyBookings, getBookingById };
