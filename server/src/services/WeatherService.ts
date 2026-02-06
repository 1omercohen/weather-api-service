import { WeatherData } from "../types";
import { IWeatherService, ICacheService } from "./interfaces";

/**
 * Weather service with caching capability
 * Implements Single Responsibility Principle and Dependency Injection
 */
export class WeatherService {
  constructor(
    private externalWeatherService: IWeatherService,
    private cacheService: ICacheService,
  ) {}

  async getWeather(city: string): Promise<WeatherData> {
    const cacheKey = this.generateCacheKey(city);

    // Try to get from cache first
    const cachedWeather = await this.cacheService.get<WeatherData>(cacheKey);
    if (cachedWeather) {
      return cachedWeather;
    }

    // Fetch from external API
    const weatherData = await this.externalWeatherService.getWeather(city);

    // Cache the result
    await this.cacheService.set(cacheKey, weatherData);

    return weatherData;
  }

  private generateCacheKey(city: string): string {
    return `weather:${city.toLowerCase()}`;
  }
}
