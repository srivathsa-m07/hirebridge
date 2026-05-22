import { getConfig } from '../config/env';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function shouldLog(level: LogLevel): boolean {
  try {
    const min = getConfig().logLevel;
    return LEVEL_ORDER[level] >= LEVEL_ORDER[min];
  } catch {
    return level !== 'debug';
  }
}

const formatLine = (
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>
): string =>
  JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: 'hirebridge-api',
    message,
    ...meta,
  });

export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    if (!shouldLog('info')) return;
    console.log(formatLine('info', message, meta));
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    if (!shouldLog('warn')) return;
    console.warn(formatLine('warn', message, meta));
  },
  error(message: string, meta?: Record<string, unknown>): void {
    if (!shouldLog('error')) return;
    console.error(formatLine('error', message, meta));
  },
  debug(message: string, meta?: Record<string, unknown>): void {
    if (!shouldLog('debug')) return;
    console.log(formatLine('debug', message, meta));
  },
  /** HTTP request completion — use from request logger middleware */
  request(meta: {
    requestId: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
    userId?: string;
  }): void {
    const level: LogLevel = meta.statusCode >= 500 ? 'error' : meta.statusCode >= 400 ? 'warn' : 'info';
    if (!shouldLog(level)) return;
    const line = formatLine(level, 'http_request', meta);
    if (level === 'error') console.error(line);
    else if (level === 'warn') console.warn(line);
    else console.log(line);
  },
  /** Auth events — login success/failure */
  auth(message: string, meta?: Record<string, unknown>): void {
    this.info(message, { category: 'auth', ...meta });
  },
  /** Performance timing for slow operations */
  perf(message: string, meta: Record<string, unknown> & { durationMs: number }): void {
    const level = meta.durationMs > 2000 ? 'warn' : 'debug';
    if (level === 'warn') this.warn(message, { category: 'performance', ...meta });
    else this.debug(message, { category: 'performance', ...meta });
  },
};
