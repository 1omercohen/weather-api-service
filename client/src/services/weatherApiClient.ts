import axios, { AxiosInstance } from "axios";
import { WeatherData, ApiError } from "../types";

export class WeatherApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = process.env.REACT_APP_API_URL || "http://localhost:3001") {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  async getWeather(city: string): Promise<WeatherData> {
    try {
      const response = await this.client.get<WeatherData>("/api/weather", {
        params: { city },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
      throw error;
    }
  }

  private handleError(error: unknown): void {
    if (axios.isAxiosError(error)) {
      console.error("API Error:", error.response?.data || error.message);
    } else {
      console.error("Unexpected error:", error);
    }
  }
}

export const weatherApiClient = new WeatherApiClient();
