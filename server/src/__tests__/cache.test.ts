import cacheService from '../services/cache.service';

describe('CacheService (memory fallback)', () => {
  beforeAll(async () => {
    await cacheService.connect();
  });

  afterAll(async () => {
    await cacheService.disconnect();
  });

  it('stores and retrieves values', async () => {
    await cacheService.set('test:key', { ok: true }, 60);
    const val = await cacheService.get<{ ok: boolean }>('test:key');
    expect(val?.ok).toBe(true);
  });

  it('getOrSet computes once', async () => {
    let calls = 0;
    const fn = async () => {
      calls += 1;
      return { n: calls };
    };
    const a = await cacheService.getOrSet('test:orset', 60, fn);
    const b = await cacheService.getOrSet('test:orset', 60, fn);
    expect(a.n).toBe(1);
    expect(b.n).toBe(1);
    expect(calls).toBe(1);
  });
});
