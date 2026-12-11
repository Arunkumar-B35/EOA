const Redis = require('ioredis');
const env = require('./env');

let redisClient = null;
let redisAvailable = false;

function getRedisClient() {
  if (!env.redisEnabled || env.nodeEnv === 'test') {
    return null;
  }

  if (!redisClient) {
    redisClient = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        if (times > 3) {
          return null;
        }
        return Math.min(times * 200, 1000);
      },
    });

    redisClient.on('ready', () => {
      redisAvailable = true;
    });

    redisClient.on('error', () => {
      redisAvailable = false;
    });

    redisClient.on('close', () => {
      redisAvailable = false;
    });
  }

  return redisClient;
}

async function initRedis() {
  const client = getRedisClient();
  if (!client) return false;
  try {
    if (client.status === 'wait') {
      await client.connect();
    }
    await client.ping();
    redisAvailable = true;
    return true;
  } catch (err) {
    redisAvailable = false;
    console.warn(`[Redis] Unavailable (${err.message}). Running with graceful fallback.`);
    return false;
  }
}

function isRedisAvailable() {
  return Boolean(redisClient && redisAvailable && redisClient.status === 'ready');
}

async function closeRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      redisClient.disconnect();
    }
    redisClient = null;
    redisAvailable = false;
  }
}

module.exports = {
  getRedisClient,
  initRedis,
  isRedisAvailable,
  closeRedis,
};

