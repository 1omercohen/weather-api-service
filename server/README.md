# Weather API - Server Documentation

## Architecture Overview

The server follows a layered architecture with clear separation of concerns:

```
HTTP Request
    ↓
Controller (HTTP handling)
    ↓
Service (Business Logic)
    ↓
Repository/External API (Data Access)
    ↓
Response
```

## Class Hierarchy

### Services (Dependency Injection)

```typescript
WeatherService
├── IWeatherService (implemented by ExternalWeatherService)
└── ICacheService (implemented by RedisCacheService)
```

### File Structure

```
src/
├── controllers/
│   └── WeatherController.ts
├── services/
│   ├── interfaces.ts           // IWeatherService, ICacheService
│   ├── ExternalWeatherService.ts    // Visual Crossing API integration
│   ├── RedisCacheService.ts
│   └── WeatherService.ts
├── middleware/
│   └── index.ts               // requestLogger, errorHandler
├── types/
│   ├── index.ts               // Domain types
│   └── express.ts             // Express augmentation
├── utils/
│   ├── config.ts              // Config management
│   ├── errors.ts              // Error handling
│   └── redis.ts               // Redis client
├── app.ts                     // Express app factory
└── index.ts                   // Server entry point
```

## 3rd Party API Integration

### Visual Crossing Weather API

The server integrates with **Visual Crossing Weather API** (https://www.visualcrossing.com/weather-api) to fetch real-time weather data.

**API Endpoint:** `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/{location}`

**Configuration:**

- Set `WEATHER_API_KEY` in environment variables
- Set `WEATHER_API_URL` to Visual Crossing endpoint
- Uses metric units (°C, m/s)

## Key Components

### WeatherController

- Handles HTTP requests
- Validates input parameters
- Delegates to WeatherService
- Returns formatted responses

### WeatherService

- Orchestrates business logic
- Checks cache before API call
- Falls back to external API
- Updates cache with fresh data
- Implements SOLID principles

### ExternalWeatherService

- Calls Visual Crossing Weather API
- Maps API response to domain model
- Handles API errors with appropriate HTTP codes
- Implements IWeatherService interface

### RedisCacheService

- Manages Redis operations
- Stores/retrieves cached weather data
- Implements configurable TTL
- Implements ICacheService interface

## Error Handling

Custom `AppError` class extends Error:

```typescript
throw new AppError("City not found", 404, { city: "Invalid" });
```

Error handler middleware catches all errors and returns:

```json
{
  "error": "Error message",
  "details": {...}
}
```

## Configuration

All configuration is centralized in `utils/config.ts`:

- Loads from `.env` file via dotenv
- Validates required variables at startup
- Throws error if critical config is missing

## Caching Strategy

**Cache Key**: `weather:{city_lowercase}`
**TTL**: 12 hours (configurable via `CACHE_EXPIRY`)
**Flow**:

1. Check Redis cache
2. If miss, fetch from OpenWeather API
3. Cache result with TTL
4. Return data

## API Endpoints

### Weather Endpoints

- `GET /api/weather?city=London` - Query parameter
- `GET /api/weather/London` - Path parameter

### System Endpoints

- `GET /health` - Health check

## Middleware Stack

1. **CORS** - Cross-Origin Resource Sharing
2. **JSON Parser** - Parse JSON request bodies
3. **Request Logger** - Log requests with unique IDs
4. **Route Handlers** - Application logic
5. **Error Handler** - Catch and format errors

## Running the Server

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Dependencies

### Production

- **express**: Web framework
- **axios**: HTTP client
- **redis**: Redis client
- **dotenv**: Environment variable loading
- **cors**: CORS middleware

### Development

- **typescript**: Type checking
- **ts-node**: TypeScript execution
- **eslint**: Code linting
- **@types/\***: Type definitions
