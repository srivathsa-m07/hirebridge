import Redis from 'ioredis';
import { getConfig } from '../config/env';
import { logger } from '../utils/logger';

type MemoryEntry = { value: string; expiresAt: number };

/**
 * Optional Redis cache with in-memory fallback.
 * Safe no-op when Redis unavailable — never blocks business logic.
 */
class CacheService {
  private redis: Redis | null = null;
  private memory = new Map<string, MemoryEntry>();
  private ready = false;

  async connect(): Promise<void> {
    const cfg = getConfig();
    if (!cfg.redisEnabled || !cfg.redisUrl) {
      logger.info('cache_memory_only', { reason: 'REDIS_URL not configured' });
      return;
    }
    try {
      this.redis = new Redis(cfg.redisUrl, {
        maxRetriesPerRequest: 2,
        lazyConnect: true,
        connectTimeout: 5000,
      });
      await this.redis.connect();
      this.ready = true;
      logger.info('cache_redis_connected');
    } catch (e) {
      logger.warn('cache_redis_unavailable', {
        err: e instanceof Error ? e.message : String(e),
      });
      this.redis?.disconnect();
      this.redis = null;
    }
  }

  async disconnect(): Promise<void> {
    if (this.redis) {
      await this.redis.quit().catch(() => undefined);
      this.redis = null;
    }
    this.memory.clear();
    this.ready = false;
  }

  private memoryGet(key: string): string | null {
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      return null;
    }
    return entry.value;
  }

  private memorySet(key: string, value: string, ttlSeconds: number): void {
    this.memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    if (this.memory.size > 500) {
      const first = this.memory.keys().next().value;
      if (first) this.memory.delete(first);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      if (this.redis && this.ready) {
        const raw = await this.redis.get(key);
        if (raw) return JSON.parse(raw) as T;
        return null;
      }
      const raw = this.memoryGet(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const ttl = ttlSeconds ?? getConfig().cacheTtlSeconds;
    const raw = JSON.stringify(value);
    try {
      if (this.redis && this.ready) {
        await this.redis.setex(key, ttl, raw);
        return;
      }
      this.memorySet(key, raw, ttl);
    } catch {
      this.memorySet(key, raw, ttl);
    }
  }

  async del(pattern: string): Promise<void> {
    try {
      if (this.redis && this.ready) {
        if (pattern.includes('*')) {
          const keys = await this.redis.keys(pattern);
          if (keys.length) await this.redis.del(...keys);
        } else {
          await this.redis.del(pattern);
        }
        return;
      }
      if (pattern.includes('*')) {
        const prefix = pattern.replace('*', '');
        for (const k of this.memory.keys()) {
          if (k.startsWith(prefix)) this.memory.delete(k);
        }
      } else {
        this.memory.delete(pattern);
      }
    } catch {
      /* non-blocking */
    }
  }

  async getOrSet<T>(key: string, ttlSeconds: number, factory: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await factory();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  isRedisConnected(): boolean {
    return Boolean(this.redis && this.ready);
  }
}

export default new CacheService();
