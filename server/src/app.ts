import express, { Express } from "express";
import cors from "cors";
import { WeatherController } from "../controllers/WeatherController";
import { WeatherService } from "../services/WeatherService";
import { ExternalWeatherService } from "../services/ExternalWeatherService";
import { RedisCacheService } from "../services/RedisCacheService";
import { requestLogger, errorHandler } from "../middleware";

export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(requestLogger);

  // Initialize services (Dependency Injection)
  const externalWeatherService = new ExternalWeatherService();
  const cacheService = new RedisCacheService();
  const weatherService = new WeatherService(externalWeatherService, cacheService);
  const weatherController = new WeatherController(weatherService);

  // Routes
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.get("/api/weather", (req, res) => weatherController.getWeather(req, res));
  app.get("/api/weather/:city", (req, res) => weatherController.getWeatherByPath(req, res));

  // Error handling
  app.use(errorHandler);

  return app;
}
