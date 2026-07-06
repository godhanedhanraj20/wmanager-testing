import { app } from './app';
import { logger } from './utils/logger';
import { getDb } from './config/database';
import { UserRepository } from './repositories/user.repository';
import { CombinationRepository } from './repositories/combination.repository';

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    logger.info('Initializing database connection...');
    await getDb();
    
    // Ensure critical indexes are created on startup
    await UserRepository.setupIndexes();
    await CombinationRepository.setupIndexes();

    const server = app.listen(PORT, () => {
      logger.info(`Server started successfully`, {
        port: PORT,
        env: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        platform: process.platform
      });
    });

    // Graceful Shutdown Handler
    const shutdown = () => {
      logger.info('SIGTERM/SIGINT received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);

  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

startServer();
