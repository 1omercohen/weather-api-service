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
  error: string;
  details?: unknown;
}
