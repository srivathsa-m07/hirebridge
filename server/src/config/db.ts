import mongoose from 'mongoose';
import { getConfig } from './env';
import { logger } from '../utils/logger';

export const connectDB = async () => {
  try {
    const mongoURI = getConfig().mongoUri;
    await mongoose.connect(mongoURI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
    });
    logger.info('mongodb_connected', { uri: mongoURI.replace(/\/\/[^@]+@/, '//***@') });
  } catch (error) {
    logger.error('mongodb_connection_failed', {
      err: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  }
};
