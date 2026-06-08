const { getRedisClient } = require('./redisClient');

const CACHE_TTL = 3600; // 1 hour in seconds

const cacheManager = {
  async get(key) {
    const client = await getRedisClient();
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  },

  async set(key, value, ttl = CACHE_TTL) {
    const client = await getRedisClient();
    await client.setEx(key, ttl, JSON.stringify(value));
  },

  async delete(key) {
    const client = await getRedisClient();
    await client.del(key);
  },

  async deletePattern(pattern) {
    const client = await getRedisClient();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(keys);
    }
  },
};

module.exports = cacheManager;
