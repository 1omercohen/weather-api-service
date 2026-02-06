import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3001", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  weatherApiKey: process.env.WEATHER_API_KEY,
  weatherApiUrl: process.env.WEATHER_API_URL || "https://api.openweathermap.org/data/2.5/weather",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  cacheExpiry: parseInt(process.env.CACHE_EXPIRY || "43200", 10), // 12 hours default
};

// Validate required environment variables
const requiredEnvVars = ["WEATHER_API_KEY"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(", ")}`);
}
