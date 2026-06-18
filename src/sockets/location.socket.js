const locationService = require('../services/location.service');
const technicianService = require('../services/technician.service');
const technicianRepository = require('../repositories/technician.repository');
const logger = require('../utils/logger.util');

const connectedTechnicians = new Map();

const registerLocationHandlers = (io, socket, user) => {
  const userId = user._id.toString();

  socket.on('location:update', async (data) => {
    try {
      const { lat, lng, accuracy, speed, heading } = data;
      if (!lat || !lng) {
        return socket.emit('location:error', { message: 'lat and lng are required' });
      }

      const technician = await technicianRepository.findByUserId(userId);
      if (!technician) {
        return socket.emit('location:error', { message: 'Technician profile not found' });
      }

      const location = await locationService.updateLocation(technician._id, userId, {
        lat,
        lng,
        accuracy,
        speed,
        heading,
      });

      await technicianService.updateOnlineStatus(technician._id, true);

      connectedTechnicians.set(userId, {
        technicianId: technician._id.toString(),
        socketId: socket.id,
        lat,
        lng,
        updatedAt: new Date(),
      });

      socket.emit('location:updated', { success: true, location });

      io.to(`tech:${technician._id}`).emit('technician:location', {
        technicianId: technician._id,
        lat,
        lng,
        timestamp: new Date(),
      });
    } catch (error) {
      logger.error(`Location update error: ${error.message}`);
      socket.emit('location:error', { message: error.message });
    }
  });

  socket.on('location:stop', async () => {
    try {
      const technician = await technicianRepository.findByUserId(userId);
      if (technician) {
        await locationService.setOffline(technician._id);
        connectedTechnicians.delete(userId);
        socket.emit('location:stopped', { success: true });
      }
    } catch (error) {
      logger.error(`Location stop error: ${error.message}`);
    }
  });

  socket.on('track:technician', (data) => {
    const { technicianId } = data;
    if (technicianId) {
      socket.join(`tech:${technicianId}`);
      socket.emit('track:joined', { technicianId });
    }
  });

  socket.on('track:stop', (data) => {
    const { technicianId } = data;
    if (technicianId) {
      socket.leave(`tech:${technicianId}`);
    }
  });
};

module.exports = { registerLocationHandlers, connectedTechnicians };
