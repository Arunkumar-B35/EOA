const redisConfig = require('../config/redis');
const env = require('../config/env');

async function getCache(key) {
  if (!redisConfig.isRedisAvailable()) {
    return { hit: false, value: null };
  }
  try {
    const client = redisConfig.getRedisClient();
    const raw = await client.get(key);
    if (!raw) {
      return { hit: false, value: null };
    }
    return { hit: true, value: JSON.parse(raw) };
  } catch (err) {
    console.warn(`[Redis Cache GET Error] ${err.message}`);
    return { hit: false, value: null };
  }
}

async function setCache(key, value, ttlSeconds = env.dashboardCacheTtlSeconds) {
  if (!redisConfig.isRedisAvailable()) {
    return false;
  }
  try {
    const client = redisConfig.getRedisClient();
    await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch (err) {
    console.warn(`[Redis Cache SET Error] ${err.message}`);
    return false;
  }
}

async function deleteCacheKeys(...keys) {
  if (!redisConfig.isRedisAvailable() || keys.length === 0) {
    return false;
  }
  try {
    const client = redisConfig.getRedisClient();
    await client.del(...keys);
    return true;
  } catch (err) {
    console.warn(`[Redis Cache DEL Error] ${err.message}`);
    return false;
  }
}

function getDashboardCacheKeys(organizationId = env.defaultOrgId) {
  return {
    adminDashboard: `dashboard:admin:${organizationId}`,
    analyticsDashboard: `dashboard:analytics:${organizationId}`,
  };
}

async function invalidateDashboardCache(organizationId = env.defaultOrgId) {
  const keys = getDashboardCacheKeys(organizationId);
  return deleteCacheKeys(keys.adminDashboard, keys.analyticsDashboard);
}

module.exports = {
  getCache,
  setCache,
  deleteCacheKeys,
  getDashboardCacheKeys,
  invalidateDashboardCache,
};

