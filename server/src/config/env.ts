/**
 * Centralized environment configuration with validation.
 * Load via `loadConfig()` at startup — never read secrets from code.
 */

export type AppConfig = {
  nodeEnv: 'development' | 'test' | 'production';
  isProduction: boolean;
  isTest: boolean;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  geminiApiKey: string;
  geminiModel: string;
  corsOrigins: string[];
  rateLimitWindowMs: number;
  rateLimitMax: number;
  redisUrl: string;
  redisEnabled: boolean;
  cacheTtlSeconds: number;
  uploadDir: string;
  maxResumeBytes: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  trustProxy: boolean;
};

function parseNumber(value: string | undefined, fallback: number): number {
  const n = parseInt(value ?? '', 10);
  return Number.isFinite(n) ? n : fallback;
}

function parseOrigins(raw: string | undefined): string[] {
  const list = (raw || 'http://localhost:5173,http://localhost:8080,http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : ['http://localhost:5173'];
}

function resolveNodeEnv(): AppConfig['nodeEnv'] {
  const v = process.env.NODE_ENV;
  if (v === 'production' || v === 'test' || v === 'development') return v;
  return 'development';
}

export function loadConfig(): AppConfig {
  const nodeEnv = resolveNodeEnv();
  const isProduction = nodeEnv === 'production';
  const isTest = nodeEnv === 'test';

  const jwtSecret = (process.env.JWT_SECRET || '').trim();
  if (!jwtSecret && !isTest) {
    throw new Error('JWT_SECRET is required');
  }

  const mongoUri = (process.env.MONGO_URI || 'mongodb://localhost:27017/hirebridge').trim();
  if (!mongoUri && !isTest) {
    throw new Error('MONGO_URI is required');
  }

  const redisUrl = (process.env.REDIS_URL || '').trim();
  const redisEnabled = Boolean(redisUrl) && process.env.REDIS_ENABLED !== 'false';

  const logLevel = (process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug')) as AppConfig['logLevel'];

  return {
    nodeEnv,
    isProduction,
    isTest,
    port: parseNumber(process.env.PORT, 5000),
    mongoUri: mongoUri || 'mongodb://localhost:27017/hirebridge_test',
    jwtSecret: jwtSecret || 'test-jwt-secret-change-in-production',
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    geminiModel: (process.env.GEMINI_MODEL || 'gemini-1.5-flash').trim(),
    corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
    rateLimitWindowMs: parseNumber(process.env.RATE_LIMIT_WINDOW_MS, 900_000),
    rateLimitMax: parseNumber(process.env.RATE_LIMIT_MAX, isProduction ? 300 : 1000),
    redisUrl,
    redisEnabled,
    cacheTtlSeconds: parseNumber(process.env.CACHE_TTL_SECONDS, 120),
    uploadDir: (process.env.UPLOAD_DIR || './uploads/resumes').trim(),
    maxResumeBytes: parseNumber(process.env.MAX_RESUME_BYTES, 10 * 1024 * 1024),
    logLevel: ['debug', 'info', 'warn', 'error'].includes(logLevel) ? logLevel : 'info',
    trustProxy: process.env.TRUST_PROXY === 'true' || isProduction,
  };
}

/** Singleton — set once at startup via `initConfig()`. */
let _config: AppConfig | null = null;

export function initConfig(): AppConfig {
  _config = loadConfig();
  return _config;
}

export function getConfig(): AppConfig {
  if (!_config) {
    _config = loadConfig();
  }
  return _config;
}

/** @deprecated Use getConfig() — kept for gradual migration */
export const env = new Proxy({} as AppConfig, {
  get(_t, prop: keyof AppConfig) {
    return getConfig()[prop];
  },
});
