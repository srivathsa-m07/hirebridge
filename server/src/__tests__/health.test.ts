import request from 'supertest';
import { createApp } from '../app';

describe('System health', () => {
  const app = createApp();

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/system/health returns structured health', async () => {
    const res = await request(app).get('/api/system/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body).toHaveProperty('checks');
    expect(res.body).toHaveProperty('uptimeSeconds');
  });

  it('GET /api/system/status returns service metadata', async () => {
    const res = await request(app).get('/api/system/status');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('hirebridge-api');
  });
});
