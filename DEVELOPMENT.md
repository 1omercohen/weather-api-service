# Weather API - Development Guide

## Development Environment Setup

### Prerequisites

- Node.js 18+ (check: `node --version`)
- Docker & Docker Compose (check: `docker --version`)
- Git (check: `git --version`)
- Text editor (VS Code recommended)

### First Time Setup

```bash
cd /Users/omercohen/projects/weather-api

# Install all dependencies
npm install

# Setup git hooks
npm run prepare
chmod +x .husky/pre-commit
chmod +x .husky/prepare-commit-msg

# Configure environment
cp server/.env.example server/.env
cp client/.env.example client/.env

# Edit server/.env - add your API key
nano server/.env
```

## Running in Development Mode

### Option 1: Start All Services (Recommended)

```bash
# Terminal 1: Start Redis
npm run docker:up

# Terminal 2: Start Server & Client together
npm run dev
```

**Result:**

- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- Redis: localhost:6379

**Using Visual Crossing Weather API:**

- API Endpoint: https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/
- Free tier includes: Current conditions, daily forecasts, and historical data
- Documentation: https://www.visualcrossing.com/resources/documentation/weather-api/

### Option 2: Start Services Individually

```bash
# Terminal 1: Start Redis
npm run docker:up

# Terminal 2: Start TypeScript server (with hot reload)
npm run server:start
# Runs: ts-node src/index.ts

# Terminal 3: Start React client
npm run client:start
# Runs: react-scripts start
```

### Option 3: Use Docker Compose for Development

```bash
# Use dev compose file for Redis only
docker-compose -f docker-compose.dev.yml up -d

# Then run server and client locally
npm run server:start
npm run client:start
```

## Common Development Tasks

### Adding a New Endpoint

1. **Create controller method**

```typescript
// server/src/controllers/WeatherController.ts
async getWeatherSummary(req: Request, res: Response): Promise<void> {
  try {
    const { city } = req.query;
    const weather = await this.weatherService.getWeather(city);
    res.json({
      summary: `${weather.city}: ${weather.temperature}°C, ${weather.description}`
    });
  } catch (error) {
    const apiError = handleError(error);
    res.status(apiError.statusCode).json({ error: apiError.message });
  }
}
```

2. **Add route**

```typescript
// server/src/app.ts
app.get("/api/weather/summary", (req, res) => weatherController.getWeatherSummary(req, res));
```

3. **Test with cURL**

```bash
curl "http://localhost:3001/api/weather/summary?city=London"
```

### Adding a New React Component

1. **Create component file**

```typescript
// client/src/components/WeatherCard.tsx
import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';

interface WeatherCardProps {
  temperature: number;
  city: string;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  temperature,
  city
}) => (
  <Card>
    <CardContent>
      <Typography variant="h5">{city}</Typography>
      <Typography>{temperature}°C</Typography>
    </CardContent>
  </Card>
);
```

2. **Use in parent component**

```typescript
// client/src/components/WeatherDisplay.tsx
import { WeatherCard } from './WeatherCard';

<WeatherCard temperature={weather.temperature} city={weather.city} />
```

3. **Test in browser** at http://localhost:3000

### Modifying the Data Model

1. **Update TypeScript interface**

```typescript
// server/src/types/index.ts
export interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  windSpeed: number;
  uvIndex?: number; // New field
}
```

2. **Update API mapping**

```typescript
// server/src/services/ExternalWeatherService.ts
private mapResponseToWeatherData(data: unknown): WeatherData {
  const apiResponse = data as any;
  return {
    // ... existing fields
    uvIndex: apiResponse.uv?.index || 0,  // New field
  };
}
```

3. **Update UI components**

```typescript
// client/src/components/WeatherDisplay.tsx
{
  icon: Sun,
  label: 'UV Index',
  value: `${weather.uvIndex}`,
  color: '#FFD700',
}
```

## Code Style & Linting

### Run ESLint

```bash
cd server
npm run lint

# Fix auto-fixable issues
npm run lint -- --fix
```

### TypeScript Type Checking

```bash
cd server
npm run type-check

# Or both server and client
npm run build
```

## Testing Locally

### Test Server Endpoints

```bash
# Health check
curl http://localhost:3001/health

# Get weather
curl "http://localhost:3001/api/weather?city=London"

# Test error handling
curl "http://localhost:3001/api/weather?city=InvalidCity123"
```

### Test with Different Cities

```bash
for city in London Paris Tokyo "New York" Sydney; do
  echo "Testing $city..."
  curl -s "http://localhost:3001/api/weather?city=$city" | jq '.temperature'
done
```

### Monitor API Response Times

```bash
time curl "http://localhost:3001/api/weather?city=London"
# First call: ~200ms (API call)
# Second call: ~5ms (cached)
```

### Test Error Scenarios

```bash
# Missing parameter
curl "http://localhost:3001/api/weather"

# Invalid city
curl "http://localhost:3001/api/weather?city=InvalidCity123"

# Check server logs
docker-compose logs -f server | grep ERROR
```

## Redis Development

### Access Redis CLI

```bash
# Interactive Redis shell
docker-compose exec redis redis-cli

# Check cached data
redis-cli> GET weather:london

# List all keys
redis-cli> KEYS *

# Clear cache
redis-cli> FLUSHALL

# Exit
redis-cli> EXIT
```

### Monitor Redis Operations

```bash
# Watch all Redis commands in real-time
docker-compose exec redis redis-cli MONITOR
```

### Check Redis Memory Usage

```bash
docker-compose exec redis redis-cli INFO memory
```

## Client Development

### React DevTools

1. Install React Developer Tools browser extension
2. Open DevTools (F12)
3. Check Component tree, Props, Hooks state

### React Query DevTools

```typescript
// client/src/index.tsx
import { ReactQueryDevtools } from 'react-query/devtools'

<QueryClientProvider client={queryClient}>
  <App />
  <ReactQueryDevtools initialIsOpen={false} />
</QueryClientProvider>
```

Then access: http://localhost:3000/#devtools

### Debug API Calls

```typescript
// Enable axios request/response logging
weatherApiClient.interceptors.request.use((config) => {
  console.log("Request:", config);
  return config;
});

weatherApiClient.interceptors.response.use((response) => {
  console.log("Response:", response);
  return response;
});
```

## Git Workflow

### Before Committing

```bash
# Husky pre-commit hook will automatically:
# 1. Check environment variables are configured
# 2. Ensure .env files are not committed
# 3. Validate required secrets

git add .
git commit -m "Feature: Add new endpoint"
# Hook runs automatically
```

### Common Git Operations

```bash
# Check what will be committed
git diff --staged

# Undo last commit (keep changes)
git reset --soft HEAD~1

# See all changes
git status

# View logs
git log --oneline -10
```

## Debugging Tips

### Server-Side Debugging

1. **Add console.log** (development only)

```typescript
async getWeather(city: string): Promise<WeatherData> {
  console.log(`[DEBUG] Fetching weather for: ${city}`);
  const cacheKey = this.generateCacheKey(city);
  console.log(`[DEBUG] Cache key: ${cacheKey}`);
  // ...
}
```

2. **View logs**

```bash
docker-compose logs -f server | grep DEBUG
```

3. **Use VS Code Debugger** (advanced)

```json
{
  "type": "node",
  "request": "launch",
  "program": "${workspaceFolder}/server/dist/index.js",
  "outFiles": ["${workspaceFolder}/server/dist/**/*.js"]
}
```

### Client-Side Debugging

1. **Browser DevTools** (F12)
   - Console tab
   - Network tab
   - Application tab

2. **React DevTools Extension**
   - Inspect components
   - Check props and hooks
   - Modify state for testing

3. **Add debug logging**

```typescript
useEffect(() => {
  console.log("City changed:", city);
  console.log("Weather data:", data);
}, [city, data]);
```

## Performance Testing

### Measure API Response Time

```bash
# With curl
time curl "http://localhost:3001/api/weather?city=London"

# With Apache Bench
ab -n 100 -c 10 "http://localhost:3001/api/weather?city=London"

# With wrk (if installed)
wrk -t4 -c100 -d30s "http://localhost:3001/api/weather?city=London"
```

### Monitor Resource Usage

```bash
# Watch server memory/CPU
docker stats weather-api-server

# Watch Redis memory
docker-compose exec redis redis-cli INFO memory | grep used_memory_human
```

## Building for Production

### Build Server

```bash
cd server
npm run build

# Check output
ls -la dist/

# Run production build
npm start
```

### Build Client

```bash
cd client
npm run build

# Check output
ls -la build/

# Serve locally to test
npx serve -s build -l 3000
```

### Build Docker Image

```bash
# Build server image
docker build -t weather-api-server server/

# Test image
docker run -p 3001:3001 weather-api-server

# With Docker Compose
docker-compose build
docker-compose up -d
```

## Troubleshooting Development Issues

### Port Already in Use

```bash
# Find process using port
lsof -i :3001
lsof -i :3000
lsof -i :6379

# Kill process
kill -9 <PID>

# Or use different ports
PORT=3002 npm run server:start
REACT_APP_PORT=3001 npm run client:start
```

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Or just in server/client
cd server && npm install
cd ../client && npm install
```

### TypeScript Errors

```bash
# Check types
npm run type-check

# Rebuild
npm run build

# Clear cache
find . -name "tsconfig.tsbuildinfo" -delete
find . -name "dist" -type d -exec rm -rf {} +
```

### Redis Connection Issues

```bash
# Check if Redis is running
docker-compose ps redis

# Restart Redis
docker-compose restart redis

# Check logs
docker-compose logs redis

# Test connection
docker-compose exec redis redis-cli ping
# Should return: PONG
```

## Best Practices

### Code Organization

- ✅ Keep functions small and focused
- ✅ Use descriptive variable names
- ✅ Add comments for complex logic
- ✅ Follow existing code style

### Performance

- ✅ Cache frequently accessed data
- ✅ Minimize API calls
- ✅ Use React Query for data fetching
- ✅ Lazy load components when possible

### Security

- ✅ Never log sensitive data
- ✅ Validate all inputs
- ✅ Use environment variables
- ✅ Don't commit .env files

### Testing

- ✅ Test edge cases
- ✅ Test error scenarios
- ✅ Use React DevTools
- ✅ Monitor network requests

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Material-UI Documentation](https://mui.com/)
- [Redis Documentation](https://redis.io/docs/)
- [Docker Documentation](https://docs.docker.com/)

## Need Help?

1. Check [README.md](README.md) for overview
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) for design
3. See [DEPLOYMENT.md](DEPLOYMENT.md) for Docker issues
4. Check [API_EXAMPLES.md](API_EXAMPLES.md) for API usage
5. View server/client logs for errors
6. Use browser DevTools for client debugging
7. Use `docker-compose logs` for container debugging

---

**Happy Development! 🚀**
