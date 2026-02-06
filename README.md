# Weather API - Full Stack Project

A modern weather API application built with TypeScript, React, Material UI, Redis caching, and Docker. This project demonstrates best practices including SOLID principles, DRY, and KISS methodology.

**Project Reference:** https://roadmap.sh/projects/weather-api-wrapper-service

## 🏗️ Project Architecture

```
weather-api/
├── server/                 # TypeScript Express API
│   ├── src/
│   │   ├── controllers/   # HTTP request handlers
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # Express middleware
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utilities (config, errors, redis)
│   ├── Dockerfile         # Server containerization
│   └── package.json
├── client/                # React + Material UI
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── services/     # API client
│   │   ├── hooks/        # Custom React hooks
│   │   ├── types/        # TypeScript types
│   │   └── index.tsx     # Entry point
│   └── package.json
├── docker-compose.yml    # Redis + Server orchestration
└── package.json          # Root workspace config
```

## 📋 Features

- **Backend (TypeScript + Express)**
  - RESTful API endpoints for weather data
  - Redis caching for improved performance
  - Error handling with custom error classes
  - Dependency Injection pattern
  - Environment variable validation
  - Graceful shutdown handling

- **Frontend (React + Material UI)**
  - Modern UI with Material Design
  - React Query for data fetching and caching
  - TypeScript for type safety
  - Responsive design
  - Loading states and error handling

- **DevOps**
  - Docker Compose for Redis setup
  - Environment variable management
  - Husky pre-commit hooks for security validation

## 🎨 Design Patterns Used

### SOLID Principles

- **S**ingle Responsibility: Each class has one reason to change
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Interfaces are properly implemented
- **I**nterface Segregation: Small, focused interfaces
- **D**ependency Inversion: Depends on abstractions, not concrete classes

### Other Patterns

- **DRY (Don't Repeat Yourself)**: Reusable services and utilities
- **KISS (Keep It Simple, Stupid)**: Clear, understandable code
- **Repository Pattern**: Abstracted data access via services
- **Factory Pattern**: Service initialization in app.ts
- **Dependency Injection**: Services injected through constructors

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- Visual Crossing Weather API key (free tier available at https://www.visualcrossing.com/)

**For detailed Visual Crossing API integration, see [VISUAL_CROSSING_GUIDE.md](VISUAL_CROSSING_GUIDE.md)**

### Installation

1. **Clone and setup**

   ```bash
   cd /Users/omercohen/projects/weather-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Server setup:

   ```bash
   cp server/.env.example server/.env
   ```

   Edit `server/.env` and add your Visual Crossing API key:

   ```env
   WEATHER_API_KEY=your_visual_crossing_api_key_here
   WEATHER_API_URL=https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline
   NODE_ENV=development
   PORT=3001
   REDIS_URL=redis://localhost:6379
   CACHE_EXPIRY=43200
   ```

   Client setup:

   ```bash
   cp client/.env.example client/.env
   ```

4. **Setup Husky git hooks**
   ```bash
   npm run prepare
   chmod +x .husky/pre-commit
   chmod +x .husky/prepare-commit-msg
   ```

### Running the Project

#### Development Mode (Local)

1. **Start Redis**

   ```bash
   npm run docker:up
   ```

2. **In another terminal, start both server and client**

   ```bash
   npm run dev
   ```

   Or start them separately:

   ```bash
   npm run server:start
   npm run client:start
   ```

3. **Access the application**
   - Client: http://localhost:3000
   - Server: http://localhost:3001
   - API health check: http://localhost:3001/health

#### Production Mode (Docker)

1. **Build and run with Docker Compose**

   ```bash
   npm run docker:up
   ```

2. **Check logs**

   ```bash
   npm run docker:logs
   ```

3. **Stop services**
   ```bash
   npm run docker:down
   ```

## 📚 API Endpoints

### GET `/api/weather`

Fetch weather data for a city

**Query Parameters:**

- `city` (required): City name (e.g., "London", "New York")

**Response:**

```json
{
  "city": "London",
  "temperature": 15.2,
  "feelsLike": 14.5,
  "humidity": 72,
  "pressure": 1013,
  "description": "partly cloudy",
  "windSpeed": 4.5
}
```

### GET `/api/weather/:city`

Alternative endpoint using path parameter

**Response:** Same as above

### GET `/health`

Health check endpoint

**Response:**

```json
{
  "status": "ok"
}
```

## 🔐 Environment Security

The project uses Husky pre-commit hooks to ensure:

1. `.env` files are never committed to the repository
2. Required environment variables are validated before committing
3. Only `.env.example` files are tracked in git

**Important:** Never commit `.env` files! They contain sensitive API keys.

## 📦 Project Structure Explanation

### Server

**Controllers** (`src/controllers/`)

- `WeatherController.ts`: Handles HTTP requests and responses
- Uses dependency injection for services

**Services** (`src/services/`)

- `ExternalWeatherService.ts`: Calls third-party weather API
- `RedisCacheService.ts`: Manages Redis cache operations
- `WeatherService.ts`: Orchestrates caching and API calls
- `interfaces.ts`: Defines service contracts

**Utilities** (`src/utils/`)

- `config.ts`: Environment variable management
- `redis.ts`: Redis client initialization
- `errors.ts`: Custom error handling

**Middleware** (`src/middleware/`)

- Request logging with unique IDs
- Error handling middleware

### Client

**Components** (`src/components/`)

- `WeatherSearchForm.tsx`: Search input and form logic
- `WeatherDisplay.tsx`: Beautiful weather data visualization

**Services** (`src/services/`)

- `weatherApiClient.ts`: Axios-based API client

**Hooks** (`src/hooks/`)

- `useWeather.ts`: React Query hook for data fetching

## 🧪 Testing API with cURL

```bash
# Get weather for London
curl "http://localhost:3001/api/weather?city=London"

# Get weather using path parameter
curl "http://localhost:3001/api/weather/Paris"

# Health check
curl "http://localhost:3001/health"
```

## 🐛 Troubleshooting

### Redis Connection Issues

```bash
# Ensure Redis container is running
docker ps

# View Redis logs
docker logs weather-api-redis

# Test Redis connection
docker exec weather-api-redis redis-cli ping
```

### Environment Variable Errors

```bash
# Check if .env files exist
ls server/.env
ls client/.env

# Re-copy from examples
cp server/.env.example server/.env
```

### Port Already in Use

```bash
# Check what's using the port
lsof -i :3001  # for server
lsof -i :3000  # for client
lsof -i :6379  # for redis
```

## 📖 Best Practices Implemented

1. **Type Safety**: Full TypeScript throughout both server and client
2. **Error Handling**: Custom error classes with proper HTTP status codes
3. **Dependency Injection**: Services are injected, not instantiated
4. **Separation of Concerns**: Clear boundaries between layers
5. **Environment Management**: Centralized config with validation
6. **Caching Strategy**: Redis integration with configurable TTL
7. **Security**: Husky hooks prevent accidental secret commits
8. **Graceful Shutdown**: Proper cleanup on process termination
9. **API Documentation**: Clear endpoint structure and examples
10. **Code Organization**: Logical folder structure following conventions

## 🔗 Technology Stack

**Server**

- Node.js / Express.js
- TypeScript
- Redis
- Axios
- Docker

**Client**

- React 18
- TypeScript
- Material-UI (@mui)
- React Query
- Axios

**DevOps**

- Docker & Docker Compose
- Husky (Git Hooks)
- npm Workspaces

## 📝 Environment Variables Reference

### Server (.env)

```env
NODE_ENV=development                           # Environment
PORT=3001                                      # Server port
WEATHER_API_KEY=your_key_here                 # OpenWeather API key
WEATHER_API_URL=https://api.openweathermap.org/data/2.5/weather
REDIS_URL=redis://localhost:6379              # Redis connection string
CACHE_EXPIRY=43200                            # Cache TTL in seconds
```

### Client (.env)

```env
REACT_APP_API_URL=http://localhost:3001       # Backend API URL
```

## 🤝 Contributing

1. Ensure all `.env` files are properly configured
2. Run `npm run prepare` to setup Husky hooks
3. Make your changes
4. Commit your code (Husky will validate)
5. Follow the existing code structure and patterns

## 📄 License

ISC

## 🆘 Support

For issues or questions, please refer to the troubleshooting section or check the GitHub issues.

---

**Happy coding!** 🚀
