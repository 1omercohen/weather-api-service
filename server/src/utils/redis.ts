import { createClient, RedisClientType } from "redis";
import { config } from "./config";

let redisClient: RedisClientType | null = null;

export async function initializeRedis(): Promise<RedisClientType> {
  if (redisClient) {
    return redisClient;
  }

  const client = createClient({
    url: config.redisUrl,
  });

  client.on("error", (err) => console.error("Redis Client Error", err));
  client.on("connect", () => console.log("Redis Client Connected"));

  await client.connect();
  redisClient = client;

  return client;
}

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error("Redis client not initialized. Call initializeRedis() first.");
  }
  return redisClient;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
