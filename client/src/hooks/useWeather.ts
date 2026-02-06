import { useQuery, UseQueryResult } from "react-query";
import { WeatherData, ApiError } from "../types";
import { weatherApiClient } from "../services/weatherApiClient";

export function useWeather(city: string | null): UseQueryResult<WeatherData, ApiError> {
  return useQuery<WeatherData, ApiError>(
    ["weather", city],
    () => {
      if (!city) {
        return Promise.reject(new Error("City is required"));
      }
      return weatherApiClient.getWeather(city);
    },
    {
      enabled: !!city,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
    },
  );
}
