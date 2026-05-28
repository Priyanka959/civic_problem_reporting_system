import 'dotenv/config';
import http from 'http';
import app from './src/app';
import connectDB from './src/config/db';
import { initSocket } from './src/config/socket';
import logger from './src/utils/logger';

const PORT = parseInt(process.env.PORT || '5000', 10);

const startServer = async (): Promise<void> => {
  // Connect to MongoDB
  await connectDB();

  // Create HTTP server
  const httpServer = http.createServer(app);

  // Initialise Socket.io
  initSocket(httpServer);

  httpServer.listen(PORT, () => {
    logger.info(`
  ┌──────────────────────────────────────────────┐
  │   Civic Complaint API                        │
  │   Environment : ${process.env.NODE_ENV?.padEnd(26)}│
  │   Port        : ${String(PORT).padEnd(26)}│
  └──────────────────────────────────────────────┘
    `);
  });

  // ─── Graceful shutdown ───────────────────────────────────────────────────
  const shutdown = (signal: string) => {
    logger.info(`${signal} received — shutting down gracefully`);
    httpServer.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    // Force exit after 10 s
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
    shutdown('UNHANDLED_REJECTION');
  });

  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
  });
};

startServer();
