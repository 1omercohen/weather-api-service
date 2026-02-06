export interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  windSpeed: number;
}

export interface ApiError {
  message: string;
  statusCode: number;
  details?: unknown;
}

export interface CacheOptions {
  ttl?: number;
  key: string;
}
