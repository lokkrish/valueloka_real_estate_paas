/**
 * Redis Configuration
 * Configures Redis client for caching and session management
 */

const redis = require('redis');
const logger = require('../utils/logger');

const config = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT, 10) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB, 10) || 0,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

// Create Redis client
const redisClient = redis.createClient({
  socket: {
    host: config.host,
    port: config.port,
  },
  password: config.password,
  database: config.db,
});

// Error handling
redisClient.on('error', (err) => {
  logger.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  logger.info('✅ Redis client connected');
});

redisClient.on('ready', () => {
  logger.info('✅ Redis client ready');
});

redisClient.on('reconnecting', () => {
  logger.warn('⚠️  Redis client reconnecting...');
});

/**
 * Connect to Redis
 * @returns {Promise<void>}
 */
const connectRedis = async () => {
  try {
    await redisClient.connect();
    logger.info('✅ Redis connection established');
  } catch (error) {
    logger.error('❌ Failed to connect to Redis:', error);
    throw error;
  }
};

/**
 * Disconnect from Redis
 * @returns {Promise<void>}
 */
const disconnectRedis = async () => {
  try {
    await redisClient.quit();
    logger.info('Redis connection closed');
  } catch (error) {
    logger.error('Error closing Redis connection:', error);
    throw error;
  }
};

/**
 * Set value in Redis with optional TTL
 * @param {string} key
 * @param {any} value
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<string>}
 */
const set = async (key, value, ttl = null) => {
  try {
    const serializedValue = JSON.stringify(value);
    if (ttl) {
      return await redisClient.setEx(key, ttl, serializedValue);
    }
    return await redisClient.set(key, serializedValue);
  } catch (error) {
    logger.error('Redis SET error:', error);
    throw error;
  }
};

/**
 * Get value from Redis
 * @param {string} key
 * @returns {Promise<any>}
 */
const get = async (key) => {
  try {
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.error('Redis GET error:', error);
    throw error;
  }
};

/**
 * Delete key from Redis
 * @param {string} key
 * @returns {Promise<number>}
 */
const del = async (key) => {
  try {
    return await redisClient.del(key);
  } catch (error) {
    logger.error('Redis DEL error:', error);
    throw error;
  }
};

/**
 * Check if key exists
 * @param {string} key
 * @returns {Promise<boolean>}
 */
const exists = async (key) => {
  try {
    const result = await redisClient.exists(key);
    return result === 1;
  } catch (error) {
    logger.error('Redis EXISTS error:', error);
    throw error;
  }
};

/**
 * Set expiry on key
 * @param {string} key
 * @param {number} seconds
 * @returns {Promise<boolean>}
 */
const expire = async (key, seconds) => {
  try {
    const result = await redisClient.expire(key, seconds);
    return result === 1;
  } catch (error) {
    logger.error('Redis EXPIRE error:', error);
    throw error;
  }
};

/**
 * Increment value
 * @param {string} key
 * @returns {Promise<number>}
 */
const incr = async (key) => {
  try {
    return await redisClient.incr(key);
  } catch (error) {
    logger.error('Redis INCR error:', error);
    throw error;
  }
};

/**
 * Flush all keys (use with caution!)
 * @returns {Promise<string>}
 */
const flushAll = async () => {
  try {
    return await redisClient.flushAll();
  } catch (error) {
    logger.error('Redis FLUSHALL error:', error);
    throw error;
  }
};

module.exports = {
  redisClient,
  connectRedis,
  disconnectRedis,
  set,
  get,
  del,
  exists,
  expire,
  incr,
  flushAll,
};
