import mongoose from 'mongoose';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import { getConfig } from '../config/env';
import cacheService from '../services/cache.service';
import { getSocketStats } from '../config/socket';

const startedAt = Date.now();

function memorySnapshot() {
  const m = process.memoryUsage();
  return {
    rssMb: Math.round(m.rss / 1024 / 1024),
    heapUsedMb: Math.round(m.heapUsed / 1024 / 1024),
    heapTotalMb: Math.round(m.heapTotal / 1024 / 1024),
    externalMb: Math.round(m.external / 1024 / 1024),
  };
}

export const getHealth = asyncHandler(async (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState;
  const dbOk = dbState === 1;
  const cfg = getConfig();
  const socket = getSocketStats();

  const checks = {
    api: true,
    database: dbOk,
    socket: socket.initialized,
    config: Boolean(cfg.jwtSecret),
  };

  const healthy = checks.api && checks.database && checks.config;

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    checks,
    memory: memorySnapshot(),
    environment: cfg.nodeEnv,
  });
});

export const getStatus = asyncHandler(async (_req: Request, res: Response) => {
  const cfg = getConfig();
  const socket = getSocketStats();

  sendSuccess(res, {
    service: 'hirebridge-api',
    version: process.env.npm_package_version || '1.0.0',
    nodeEnv: cfg.nodeEnv,
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    startedAt: new Date(startedAt).toISOString(),
    database: {
      connected: mongoose.connection.readyState === 1,
      name: mongoose.connection.name,
      host: mongoose.connection.host,
    },
    socket: {
      initialized: socket.initialized,
      connections: socket.connections,
    },
    cache: {
      redis: cacheService.isRedisConnected(),
      mode: cacheService.isRedisConnected() ? 'redis' : 'memory',
    },
    memory: memorySnapshot(),
    features: {
      gemini: Boolean(cfg.geminiApiKey),
      redis: cfg.redisEnabled,
    },
    readiness: {
      jwtConfigured: Boolean(cfg.jwtSecret),
      mongoConfigured: Boolean(cfg.mongoUri),
      corsOrigins: cfg.corsOrigins.length,
    },
  });
});
