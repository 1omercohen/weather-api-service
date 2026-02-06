import { Request, Response } from "express";
import { WeatherService } from "../services/WeatherService";
import { handleError } from "../utils/errors";

/**
 * Weather Controller
 * Handles HTTP requests and delegates business logic to services
 * Implements Single Responsibility Principle
 */
export class WeatherController {
  constructor(private weatherService: WeatherService) {}

  async getWeather(req: Request, res: Response): Promise<void> {
    try {
      const { city } = req.query;

      if (!city || typeof city !== "string") {
        res.status(400).json({
          error: "City parameter is required and must be a string",
        });
        return;
      }

      const weather = await this.weatherService.getWeather(city);
      res.status(200).json(weather);
    } catch (error) {
      const apiError = handleError(error);
      res.status(apiError.statusCode).json({
        error: apiError.message,
        details: apiError.details,
      });
    }
  }

  async getWeatherByPath(req: Request, res: Response): Promise<void> {
    try {
      const { city } = req.params;

      if (!city) {
        res.status(400).json({
          error: "City parameter is required",
        });
        return;
      }

      const weather = await this.weatherService.getWeather(city);
      res.status(200).json(weather);
    } catch (error) {
      const apiError = handleError(error);
      res.status(apiError.statusCode).json({
        error: apiError.message,
        details: apiError.details,
      });
    }
  }
}
