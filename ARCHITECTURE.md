# Weather API - Architecture & Design Patterns

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  WeatherSearchForm Component                             │   │
│  │  - Input validation                                      │   │
│  │  - Form submission                                       │   │
│  └────────────────────────┬────────────────────────────────┘   │
│                           │                                      │
│  ┌────────────────────────▼────────────────────────────────┐   │
│  │  useWeather Hook (React Query)                           │   │
│  │  - Data fetching                                         │   │
│  │  - Caching                                               │   │
│  │  - State management                                      │   │
│  └────────────────────────┬────────────────────────────────┘   │
│                           │                                      │
│  ┌────────────────────────▼────────────────────────────────┐   │
│  │  WeatherApiClient (Axios)                                │   │
│  │  - HTTP requests                                         │   │
│  │  - Error handling                                        │   │
│  └────────────────────────┬────────────────────────────────┘   │
└─────────────────────────────┼──────────────────────────────────┘
                              │
                              │ HTTP
                              │
┌─────────────────────────────▼──────────────────────────────────┐
│                    SERVER (Express + TypeScript)                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  HTTP Request → Express Router                          │  │
│  │  - CORS Middleware                                      │  │
│  │  - Request Logger Middleware                            │  │
│  └────────────────────────┬────────────────────────────────┘  │
│                           │                                     │
│  ┌────────────────────────▼────────────────────────────────┐  │
│  │  WeatherController                                      │  │
│  │  - Request parsing & validation                         │  │
│  │  - Response formatting                                  │  │
│  └────────────────────────┬────────────────────────────────┘  │
│                           │                                     │
│  ┌────────────────────────▼────────────────────────────────┐  │
│  │  WeatherService (Business Logic)                        │  │
│  │  - Orchestrates cache & API calls                       │  │
│  │  - Dependency Injection                                 │  │
│  └──────────┬──────────────────────────┬───────────────────┘  │
│             │                          │                        │
│  ┌──────────▼─────────────┐  ┌────────▼───────────────────┐  │
│  │  RedisCacheService     │  │  ExternalWeatherService    │  │
│  │  - Cache get/set       │  │  - Calls OpenWeather API   │  │
│  │  - TTL management      │  │  - Response mapping        │  │
│  │  - Implements Cache    │  │  - Implements Weather      │  │
│  │    Interface           │  │    Interface               │  │
│  └──────────┬─────────────┘  └────────┬───────────────────┘  │
│             │                          │                        │
│  ┌──────────▼─────────────┐  ┌────────▼───────────────────┐  │
│  │     Redis Cache        │  │  OpenWeather API           │  │
│  │  (External Service)    │  │  (External Service)        │  │
│  └────────────────────────┘  └────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Error Handler Middleware                               │  │
│  │  - Catches exceptions                                   │  │
│  │  - Formats error responses                              │  │
│  └─────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## SOLID Principles Implementation

### 1. Single Responsibility Principle (SRP)

Each class has ONE reason to change:

```typescript
// ✅ Good: Single Responsibility
class ExternalWeatherService implements IWeatherService {
  // Only responsible for calling external API
  async getWeather(city: string): Promise<WeatherData> {}
}

class RedisCacheService implements ICacheService {
  // Only responsible for cache operations
  async get<T>(key: string): Promise<T | null> {}
}

class WeatherController {
  // Only responsible for HTTP handling
  async getWeather(req: Request, res: Response): Promise<void> {}
}

// ❌ Bad: Multiple responsibilities
class WeatherManager {
  // Calls API, manages cache, handles HTTP requests
  // Too many reasons to change!
}
```

### 2. Open/Closed Principle (OCP)

Classes are open for extension, closed for modification:

```typescript
// ✅ Good: Can extend without modifying existing code
interface IWeatherService {
  getWeather(city: string): Promise<WeatherData>;
}

class ExternalWeatherService implements IWeatherService { }

// Can add new implementation without changing existing code
class MockWeatherService implements IWeatherService { }

// ❌ Bad: Must modify existing code to add functionality
class WeatherService {
  if (useCache) { /* cache logic */ }
  else { /* api logic */ }
  // Adding new source requires modifying this class
}
```

### 3. Liskov Substitution Principle (LSP)

Derived classes can substitute base classes:

```typescript
// ✅ Good: Both implementations follow contract exactly
interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
}

class RedisCacheService implements ICacheService {
  // Implements exactly as contract specifies
}

class MemoryCacheService implements ICacheService {
  // Can substitute RedisCacheService without issues
}

// Both are interchangeable:
const cacheService: ICacheService = new RedisCacheService();
// OR
const cacheService: ICacheService = new MemoryCacheService();
```

### 4. Interface Segregation Principle (ISP)

Clients should not depend on interfaces they don't use:

```typescript
// ✅ Good: Focused, segregated interfaces
interface IWeatherService {
  getWeather(city: string): Promise<WeatherData>;
}

interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
}

// ❌ Bad: Fat interface forcing unnecessary dependencies
interface IWeatherManager {
  getWeather(city: string): Promise<WeatherData>;
  cacheGet(key: string): Promise<unknown>;
  cacheSet(key: string, value: unknown): Promise<void>;
  logRequest(method: string, path: string): void;
  // Clients must depend on all these even if they need only one
}
```

### 5. Dependency Inversion Principle (DIP)

Depend on abstractions, not concretions:

```typescript
// ✅ Good: Depend on interfaces
class WeatherService {
  constructor(
    private externalWeatherService: IWeatherService,
    private cacheService: ICacheService,
  ) {}
}

// Inject implementations
const weatherService = new WeatherService(new ExternalWeatherService(), new RedisCacheService());

// ❌ Bad: Direct dependency on concrete class
class WeatherService {
  private externalWeatherService = new ExternalWeatherService();
  private cacheService = new RedisCacheService();
  // Can't easily test or swap implementations
}
```

## DRY (Don't Repeat Yourself) Implementation

```typescript
// ✅ Good: Reusable cache key generation
class WeatherService {
  private generateCacheKey(city: string): string {
    return `weather:${city.toLowerCase()}`;
  }

  async getWeather(city: string): Promise<WeatherData> {
    const cacheKey = this.generateCacheKey(city);
    // Use cacheKey everywhere
  }
}

// ❌ Bad: Repeated cache key logic
class WeatherService {
  async getWeather(city: string): Promise<WeatherData> {
    const cacheKey1 = `weather:${city.toLowerCase()}`;
    const cached = await this.cache.get(cacheKey1);

    // Later...
    const cacheKey2 = `weather:${city.toLowerCase()}`;
    await this.cache.set(cacheKey2, data);
    // Repeated logic!
  }
}
```

## KISS (Keep It Simple, Stupid) Implementation

```typescript
// ✅ Good: Simple, clear logic
class WeatherService {
  async getWeather(city: string): Promise<WeatherData> {
    const cacheKey = this.generateCacheKey(city);

    // Try cache first
    const cached = await this.cacheService.get<WeatherData>(cacheKey);
    if (cached) return cached;

    // Fetch from API
    const data = await this.externalWeatherService.getWeather(city);

    // Cache result
    await this.cacheService.set(cacheKey, data);

    return data;
  }
}

// ❌ Bad: Over-engineered, complex logic
class WeatherService {
  async getWeather(city: string, options?: WeatherOptions): Promise<WeatherData | null> {
    try {
      const cacheKey = this.generateCacheKeyWithOptionsHash(city, options);
      const cached = await this.cacheService.getWithMetadata(cacheKey);

      if (cached?.isValid && !cached?.isExpiring) {
        return this.transformCachedData(cached.data, options);
      }

      if (cached?.isExpiring) {
        // Background refresh logic
        this.refreshCacheInBackground(cacheKey);
        return this.transformCachedData(cached.data, options);
      }

      // ... more complex logic
    } catch (error) {
      // Complex error recovery
    }
  }
}
```

## Design Patterns Used

### 1. Dependency Injection Pattern

```typescript
// Services depend on abstractions
class WeatherService {
  constructor(
    private weather: IWeatherService,
    private cache: ICacheService,
  ) {}
}

// Create with dependencies
const weatherService = new WeatherService(new ExternalWeatherService(), new RedisCacheService());
```

### 2. Repository Pattern

```typescript
// Services act as repositories/data sources
interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
}

interface IWeatherService {
  getWeather(city: string): Promise<WeatherData>;
}
```

### 3. Factory Pattern

```typescript
// App factory creates all services
function createApp(): Express {
  const externalWeatherService = new ExternalWeatherService();
  const cacheService = new RedisCacheService();
  const weatherService = new WeatherService(externalWeatherService, cacheService);
  const weatherController = new WeatherController(weatherService);

  // Use services in routes...
}
```

### 4. Singleton Pattern

```typescript
// Single Redis client instance
let redisClient: RedisClientType | null = null;

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error("Not initialized");
  }
  return redisClient;
}
```

### 5. Observer Pattern (React)

```typescript
// React Query observes data changes
const { data, isLoading, error } = useWeather(city);

// Components re-render when data changes
return <WeatherDisplay weather={data} />;
```

## Error Handling Strategy

```typescript
// Custom error class with proper structure
class AppError extends Error implements ApiError {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

// Proper error throwing
if (!apiResponse) {
  throw new AppError("City not found", 404, { city });
}

// Centralized error handling in middleware
app.use((err: Error, req: Request, res: Response) => {
  const apiError = handleError(err);
  res.status(apiError.statusCode).json(apiError);
});
```

## Configuration Management

```typescript
// Centralized, validated configuration
export const config = {
  port: process.env.PORT || 3001,
  weatherApiKey: process.env.WEATHER_API_KEY,
  // ... other config
};

// Validation happens on startup
if (!process.env.WEATHER_API_KEY) {
  throw new Error("WEATHER_API_KEY is required");
}
```

## Data Flow Example

1. **User searches for "London"**

   ```
   Input: city = "London"
   ```

2. **Client makes API call**

   ```typescript
   await weatherApiClient.getWeather("London");
   // → GET /api/weather?city=London
   ```

3. **Server processes request**

   ```typescript
   weatherController.getWeather(req, res);
   // → Validates input
   // → Calls WeatherService.getWeather("London")
   ```

4. **Business logic layer**

   ```typescript
   weatherService.getWeather("London");
   // → Check cache (key: "weather:london")
   // → Cache miss → Call ExternalWeatherService
   // → External API (Visual Crossing) returns data
   // → Map Visual Crossing response to WeatherData
   // → Cache result with 12hr TTL
   // → Return data to controller
   ```

5. **Response sent to client**

   ```json
   {
     "city": "London, United Kingdom",
     "temperature": 15.2,
     "humidity": 72,
     ...
   }
   ```

6. **Client displays data**
   ```typescript
   <WeatherDisplay weather={data} />
   // → Beautiful Material UI display
   ```

## Testing Strategy

With this architecture, testing is easy:

```typescript
// Easy to mock services
const mockWeatherService = {
  getWeather: jest.fn().mockResolvedValue({
    city: "London",
    temperature: 15,
    // ...
  }),
};

const mockCacheService = {
  get: jest.fn().mockResolvedValue(null),
  set: jest.fn(),
};

// Test with mocks
const service = new WeatherService(mockWeatherService, mockCacheService);
const result = await service.getWeather("London");
expect(mockWeatherService.getWeather).toHaveBeenCalledWith("London");
```

---

This architecture ensures:

- ✅ Easy to understand
- ✅ Easy to test
- ✅ Easy to modify
- ✅ Easy to extend
- ✅ Follows industry best practices
- ✅ Production ready
