require('dotenv').config();

const http = require('http');
const { Server: SocketIOServer } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/database');
const { initializeFirebase } = require('./config/firebase');
const { initializeSockets } = require('./sockets/socket.handler');
const logger = require('./utils/logger.util');

const PORT = parseInt(process.env.PORT || '5000', 10);

const startServer = async () => {
  try {
    await connectDB();

    initializeFirebase();

    const httpServer = http.createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    initializeSockets(io);

    app.set('io', io);

    httpServer.listen(PORT, () => {
      logger.info(`
╔════════════════════════════════════════════════╗
║        Bualvo Market Platform API              ║
║  Environment : ${(process.env.NODE_ENV || 'development').padEnd(29)}║
║  Port        : ${String(PORT).padEnd(29)}║
║  Docs        : http://localhost:${PORT}/api/docs    ║
╚════════════════════════════════════════════════╝
      `);
    });

    httpServer.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use`);
      } else {
        logger.error(`Server error: ${error.message}`);
      }
      process.exit(1);
    });

    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      httpServer.close(async () => {
        logger.info('HTTP server closed');
        const mongoose = require('mongoose');
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      logger.error(`Unhandled Rejection: ${reason}`);
      if (process.env.NODE_ENV === 'production') {
        gracefulShutdown('UNHANDLED_REJECTION');
      }
    });

    process.on('uncaughtException', (error) => {
      logger.error(`Uncaught Exception: ${error.message}\n${error.stack}`);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    return httpServer;
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
