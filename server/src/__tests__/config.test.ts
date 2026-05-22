import { loadConfig } from '../config/env';

describe('loadConfig', () => {
  it('loads test configuration with safe defaults', () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-secret';
    const cfg = loadConfig();
    expect(cfg.nodeEnv).toBe('test');
    expect(cfg.jwtSecret).toBeTruthy();
    expect(cfg.isTest).toBe(true);
  });

  it('throws when JWT_SECRET missing in production', () => {
    process.env.NODE_ENV = 'production';
    process.env.JWT_SECRET = '';
    expect(() => loadConfig()).toThrow(/JWT_SECRET/);
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'test-jwt-secret';
  });
});
