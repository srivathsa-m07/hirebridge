process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hirebridge_test';
process.env.REDIS_ENABLED = 'false';
process.env.LOG_LEVEL = 'error';

import { initConfig } from '../config/env';

initConfig();
