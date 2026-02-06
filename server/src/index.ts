import { createApp } from "./app";
import { config } from "./utils/config";
import { initializeRedis, closeRedis } from "./utils/redis";

async function startServer(): Promise<void> {
  try {
    // Initialize Redis connection
    await initializeRedis();
    console.log("Redis connection established");

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`🚀 Weather API server running on http://localhost:${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      console.log("\nShutting down gracefully...");
      server.close(async () => {
        await closeRedis();
        process.exit(0);
      });
    });

    process.on("SIGTERM", async () => {
      console.log("\nTermination signal received, shutting down...");
      server.close(async () => {
        await closeRedis();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
