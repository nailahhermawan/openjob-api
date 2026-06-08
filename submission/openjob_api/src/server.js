require('dotenv').config();
const express = require('express');
const routes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');
const { getRedisClient } = require('./utils/redisClient');

const app = express();
const HOST = process.env.HOST || 'localhost';
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(routes);
app.use(errorHandler);

const start = async () => {
  try {
    // Initialize Redis connection
    await getRedisClient();
  } catch (err) {
    console.warn('Redis unavailable, caching disabled:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`Server berjalan pada http://${HOST}:${PORT}`);
  });
};

start();
