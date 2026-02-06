import { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";

/**
 * Middleware for request logging and request ID tracking
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const requestId = uuidv4();
  req.id = requestId;

  console.log(`[${new Date().toISOString()}] ${requestId} - ${req.method} ${req.path}`);

  const startTime = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] ${requestId} - ${res.statusCode} (${duration}ms)`);
  });

  next();
};

/**
 * Error handling middleware
 */
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error(`[ERROR] ${req.id} - ${err.message}`, err);

  res.status(500).json({
    error: "Internal server error",
    requestId: req.id,
  });
};
