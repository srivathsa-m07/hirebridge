import dotenv from 'dotenv';
import path from 'path';

// Explicitly load .env from the server root directory
// Using process.cwd() to ensure we load from the current working directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import http from 'http';
import { initConfig, getConfig } from './config/env';
import { createApp } from './app';
import { connectDB } from './config/db';
import { initSocket } from './config/socket';
import cacheService from './services/cache.service';
import { logger } from './utils/logger';

const startServer = async () => {
  try {
    initConfig();
    const cfg = getConfig();

    await connectDB();
    await cacheService.connect();

    const app = createApp();
    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(cfg.port, () => {
      logger.info('server_listening', {
        port: cfg.port,
        nodeEnv: cfg.nodeEnv,
        cache: cacheService.isRedisConnected() ? 'redis' : 'memory',
      });
    });

    const shutdown = async (signal: string) => {
      logger.info('server_shutdown', { signal });
      httpServer.close();
      await cacheService.disconnect();
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('server_start_failed', {
      err: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
};

startServer();
