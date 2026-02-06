import axios from "axios";
import { WeatherData } from "../types";
import { IWeatherService } from "./interfaces";
import { AppError } from "../utils/errors";
import { config } from "../utils/config";

/**
 * External Weather Service using Visual Crossing Weather API
 * Implements IWeatherService interface for dependency injection
 */
export class ExternalWeatherService implements IWeatherService {
  private apiKey: string;
  private apiUrl: string;

  constructor(apiKey: string = config.weatherApiKey, apiUrl: string = config.weatherApiUrl) {
    if (!apiKey) {
      throw new Error("Weather API key is required");
    }
    this.apiKey = apiKey;
    this.apiUrl = apiUrl;
  }

  async getWeather(city: string): Promise<WeatherData> {
    try {
      // Visual Crossing API endpoint: /timeline/{location}
      const url = `${this.apiUrl}/${encodeURIComponent(city)}`;

      const response = await axios.get(url, {
        params: {
          unitGroup: "metric",
          contentType: "json",
          key: this.apiKey,
        },
      });

      return this.mapResponseToWeatherData(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const statusCode = error.response?.status || 500;
        const message = error.response?.data?.message || "Failed to fetch weather data";
        throw new AppError(message, statusCode, error.response?.data);
      }
      throw new AppError("Failed to fetch weather data", 500);
    }
  }

  /**
   * Map Visual Crossing API response to our WeatherData interface
   * Visual Crossing returns: currentConditions, resolvedAddress, days array, etc.
   */
  private mapResponseToWeatherData(data: unknown): WeatherData {
    const apiResponse = data as any;

    // Extract current conditions from Visual Crossing response
    const currentConditions = apiResponse.currentConditions || {};
    const resolvedAddress = apiResponse.resolvedAddress || "Unknown";

    return {
      city: resolvedAddress,
      temperature: currentConditions.temp || 0,
      feelsLike: currentConditions.feelslike || currentConditions.temp || 0,
      humidity: currentConditions.humidity || 0,
      pressure: currentConditions.pressure || 0,
      description: currentConditions.conditions || "No description",
      windSpeed: currentConditions.windspeed || 0,
    };
  }
}
