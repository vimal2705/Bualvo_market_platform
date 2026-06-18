const { verifyAccessToken } = require('../utils/jwt.util');
const userRepository = require('../repositories/user.repository');
const { registerLocationHandlers } = require('./location.socket');
const logger = require('../utils/logger.util');

const connectedUsers = new Map();

const initializeSockets = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      const decoded = verifyAccessToken(token);
      const user = await userRepository.findById(decoded.userId);

      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }

      socket.user = user;
      socket.userId = user._id.toString();
      next();
    } catch (error) {
      next(new Error(`Authentication failed: ${error.message}`));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    const user = socket.user;

    logger.info(`Socket connected: ${socket.id}, User: ${userId}, Role: ${user.role}`);

    connectedUsers.set(userId, { socketId: socket.id, role: user.role, connectedAt: new Date() });

    socket.join(`user:${userId}`);
    socket.join(`role:${user.role}`);

    socket.emit('connected', {
      socketId: socket.id,
      userId,
      role: user.role,
    });

    if (user.role === 'technician') {
      registerLocationHandlers(io, socket, user);
    }

    socket.on('booking:subscribe', (data) => {
      const { bookingId } = data;
      if (bookingId) socket.join(`booking:${bookingId}`);
    });

    socket.on('ping', () => {
      socket.emit('pong', { timestamp: new Date() });
    });

    socket.on('disconnect', async (reason) => {
      logger.info(`Socket disconnected: ${socket.id}, Reason: ${reason}`);
      connectedUsers.delete(userId);

      if (user.role === 'technician') {
        try {
          const technicianRepository = require('../repositories/technician.repository');
          const technician = await technicianRepository.findByUserId(userId);
          if (technician) {
            await require('../services/location.service').setOffline(technician._id);
          }
        } catch (err) {
          logger.error(`Disconnect cleanup error: ${err.message}`);
        }
      }
    });

    socket.on('error', (error) => {
      logger.error(`Socket error for user ${userId}: ${error.message}`);
    });
  });

  logger.info('Socket.IO initialized');
  return io;
};

const emitToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data);
};

const emitToRole = (io, role, event, data) => {
  io.to(`role:${role}`).emit(event, data);
};

const emitToBooking = (io, bookingId, event, data) => {
  io.to(`booking:${bookingId}`).emit(event, data);
};

const getConnectedUsers = () => connectedUsers;

module.exports = { initializeSockets, emitToUser, emitToRole, emitToBooking, getConnectedUsers };
