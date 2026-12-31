const { createClient } = require("redis");

// Create Redis client (uses REDIS_URL from .env, or default localhost)
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  RESP: 2,
});

// Log Redis errors without crashing the server
redisClient.on("error", (err) => {
  console.error("Redis error:", err.message);
});

// Connect to Redis once when the app starts
const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
      console.log("Redis connected");
    }
  } catch (error) {
    console.warn("Redis not available, continuing without cache:", error.message);
  }
};

module.exports = { redisClient, connectRedis };
