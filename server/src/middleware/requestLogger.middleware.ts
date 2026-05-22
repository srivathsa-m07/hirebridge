import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/** Structured request/response logging with duration — skips noisy health probes in production */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = process.hrtime.bigint();
  const skipPaths = ['/api/health', '/api/system/health', '/api/system/status'];

  res.on('finish', () => {
    if (skipPaths.some((p) => req.path === p || req.originalUrl.startsWith(p))) {
      return;
    }
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    logger.request({
      requestId: req.requestId ?? 'unknown',
      method: req.method,
      path: req.originalUrl.split('?')[0],
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      userId: (req as { user?: { _id?: { toString(): string } } }).user?._id?.toString(),
    });
  });

  next();
};
