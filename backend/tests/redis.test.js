const request = require('supertest');
const redisConfig = require('../src/config/redis');
const app = require('../src/app');
const { createAdminFixture } = require('./helpers');

describe('Redis Caching & Fallback Behavior', () => {
  let memoryRedisStore;
  let mockClient;

  beforeEach(() => {
    jest.restoreAllMocks();
    memoryRedisStore = new Map();
    mockClient = {
      get: jest.fn(async (key) => memoryRedisStore.get(key) || null),
      set: jest.fn(async (key, val) => {
        memoryRedisStore.set(key, val);
        return 'OK';
      }),
      del: jest.fn(async (...keys) => {
        let deleted = 0;
        for (const k of keys) {
          if (memoryRedisStore.delete(k)) deleted += 1;
        }
        return deleted;
      }),
      incr: jest.fn(async (key) => {
        const curr = Number(memoryRedisStore.get(key) || 0) + 1;
        memoryRedisStore.set(key, String(curr));
        return curr;
      }),
      expire: jest.fn(async () => 1),
    };
  });

  test('dashboard serves cache miss first, then cache hit, and invalidates on employee mutation', async () => {
    jest.spyOn(redisConfig, 'isRedisAvailable').mockReturnValue(true);
    jest.spyOn(redisConfig, 'getRedisClient').mockReturnValue(mockClient);

    const { token } = await createAdminFixture();

    // First request -> MISS and caches payload
    const first = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(first.status).toBe(200);
    expect(first.headers['x-cache']).toBe('MISS');
    expect(mockClient.set).toHaveBeenCalledTimes(1);

    // Second request -> HIT from Redis
    const second = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(second.status).toBe(200);
    expect(second.headers['x-cache']).toBe('HIT');

    // Create employee -> invalidates dashboard cache
    await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        fullName: 'Cache Test User',
        email: 'cache.user@test.local',
        password: 'Password123!',
        employeeId: 'EMP-7001',
        department: 'Engineering',
        jobRole: 'QA Engineer',
        joiningDate: '2026-06-01',
      });

    expect(mockClient.del).toHaveBeenCalled();

    // Subsequent dashboard request -> MISS with updated count
    const third = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(third.status).toBe(200);
    expect(third.headers['x-cache']).toBe('MISS');
    expect(third.body.data.summary.totalEmployees).toBe(1);
  });

  test('falls back gracefully to MongoDB when Redis is unavailable', async () => {
    jest.spyOn(redisConfig, 'isRedisAvailable').mockReturnValue(false);

    const { token } = await createAdminFixture();

    const res = await request(app)
      .get('/api/dashboard/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.headers['x-cache']).toBe('MISS');
  });
});

