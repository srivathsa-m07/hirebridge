import rateLimit from 'express-rate-limit';
import { getConfig } from '../config/env';

/**
 * Lazy-loaded factory for API rate limiter.
 * Called after config is initialized to avoid premature env validation.
 */
export function getApiRateLimiter() {
  return rateLimit({
    windowMs: getConfig().rateLimitWindowMs,
    max: getConfig().rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
  });
}

/**
 * Lazy-loaded factory for auth rate limiter.
 * Called after config is initialized to avoid premature env validation.
 */
export function getAuthRateLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts, please try again later.' },
  });
}
