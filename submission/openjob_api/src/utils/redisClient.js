const { createClient } = require('redis');

let client;

const getRedisClient = async () => {
  if (!client) {
    client = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: 6379,
      },
    });

    client.on('error', (err) => console.error('Redis error:', err));

    await client.connect();
    console.log('Redis connected');
  }
  return client;
};

module.exports = { getRedisClient };
