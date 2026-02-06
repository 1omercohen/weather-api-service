import { ICacheService } from "./interfaces";
import { getRedisClient } from "../utils/redis";
import { config } from "../utils/config";

export class RedisCacheService implements ICacheService {
  async get<T>(key: string): Promise<T | null> {
    const client = getRedisClient();
    const cachedValue = await client.get(key);

    if (!cachedValue) {
      return null;
    }

    try {
      return JSON.parse(cachedValue) as T;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T, ttl: number = config.cacheExpiry): Promise<void> {
    const client = getRedisClient();
    const jsonValue = JSON.stringify(value);

    await client.setEx(key, ttl, jsonValue);
  }

  async delete(key: string): Promise<void> {
    const client = getRedisClient();
    await client.del(key);
  }
}
