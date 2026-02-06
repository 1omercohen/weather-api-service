# 🎨 Weather API - Visual Guide & Cheat Sheet

## 📊 Project Overview Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        WEATHER API PROJECT                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────┐      ┌──────────────────────┐             │
│  │   REACT CLIENT       │      │   EXPRESS SERVER     │             │
│  │  (Port 3000)         │      │   (Port 3001)        │             │
│  │                      │      │                      │             │
│  │ • Material UI        │      │ • TypeScript         │             │
│  │ • React Query        │      │ • Redis Cache        │             │
│  │ • Responsive Design  │      │ • Error Handling     │             │
│  │ • Weather Display    │      │ • Dependency Inj.    │             │
│  └──────────┬───────────┘      └──────────┬───────────┘             │
│             │                             │                         │
│             │        HTTP API             │                         │
│             └─────────────────────────────┘                         │
│                                                                      │
│                    ┌──────────────────┐                             │
│                    │   REDIS CACHE    │                             │
│                    │  (Port 6379)     │                             │
│                    │                  │                             │
│                    │ • 12hr TTL       │                             │
│                    │ • Docker         │                             │
│                    └──────────────────┘                             │
│                                                                      │
│          ┌────────────────────────────────────────────┐            │
│          │  3RD PARTY API - OpenWeather Service       │            │
│          │  https://api.openweathermap.org/data/2.5  │            │
│          └────────────────────────────────────────────┘            │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 🔄 Request/Response Flow

```
USER INPUT (City Name)
    ↓
REACT FORM COMPONENT
    │ onChange + onSubmit
    ↓
useWeather HOOK
    │ triggered with city
    ↓
REACT QUERY
    │ manages caching
    ↓
WeatherApiClient (Axios)
    │ HTTP GET /api/weather?city=London
    ↓
EXPRESS SERVER
    │
    ├─→ WeatherController
    │   │ validates input
    │   ↓
    │   WeatherService
    │   │
    │   ├─→ Check Redis Cache
    │   │   │ HIT: return cached data
    │   │   │ MISS: continue
    │   │   ↓
    │   │   ExternalWeatherService
    │   │   │ calls OpenWeather API
    │   │   ↓
    │   │   RedisCacheService
    │   │   │ cache result (12h TTL)
    │   │   ↓
    │   └─→ Return WeatherData
    │
    ├─→ Response JSON
    │   ↓
    └─→ Error Handler (if error)

    ↓
CLIENT RECEIVES DATA
    │
    ├─→ Loading State (show spinner)
    ├─→ Success State (show data)
    └─→ Error State (show error message)

    ↓
UI RENDERS
    │ WeatherDisplay Component
    │ with Material UI Cards
    ↓
USER SEES BEAUTIFUL WEATHER INFO
```

## 📁 File Organization Quick Reference

### Server Structure

```
server/
├── src/
│   ├── index.ts ........................ Entry point (start here!)
│   ├── app.ts .......................... Express app setup
│   │
│   ├── controllers/
│   │   └── WeatherController.ts ...... HTTP request handler
│   │
│   ├── services/
│   │   ├── interfaces.ts ............. Service contracts
│   │   ├── ExternalWeatherService ... API integration
│   │   ├── RedisCacheService ........ Cache management
│   │   └── WeatherService ........... Business logic
│   │
│   ├── middleware/
│   │   └── index.ts .................. Request logging, error handling
│   │
│   ├── types/
│   │   ├── index.ts .................. Domain models
│   │   └── express.ts ................ Express augmentation
│   │
│   └── utils/
│       ├── config.ts ................. Environment config
│       ├── errors.ts ................. Error classes
│       └── redis.ts .................. Redis setup
│
├── Dockerfile ......................... Container config
├── tsconfig.json ...................... TypeScript config
├── .eslintrc.json ..................... Code linting rules
├── package.json ....................... Dependencies
└── README.md .......................... Server docs
```

### Client Structure

```
client/
├── src/
│   ├── index.tsx ...................... Entry point
│   ├── App.tsx ........................ Main component
│   ├── App.css ........................ Global styles
│   │
│   ├── components/
│   │   ├── WeatherSearchForm.tsx ..... Search UI
│   │   └── WeatherDisplay.tsx ........ Display UI
│   │
│   ├── services/
│   │   └── weatherApiClient.ts ....... API wrapper
│   │
│   ├── hooks/
│   │   └── useWeather.ts ............. Data fetching
│   │
│   ├── types/
│   │   └── index.ts .................. Interfaces
│   │
│   ├── public/
│   │   └── index.html ................ HTML template
│   │
│   ├── tsconfig.json ................. TypeScript config
│   ├── package.json .................. Dependencies
│   └── README.md ...................... Client docs
```

## 🚀 Command Cheat Sheet

### Setup & Installation

```bash
npm install                    # Install all deps
npm run prepare               # Setup Husky hooks
chmod +x .husky/*            # Make hooks executable
```

### Development

```bash
npm run dev                   # Run everything
npm run server:start          # Backend only
npm run client:start          # Frontend only
npm run docker:up             # Start Redis
npm run docker:down           # Stop Redis
npm run docker:logs           # View Redis logs
```

### Building

```bash
npm run build                 # Build for production
npm start                     # Run production build
npm run type-check            # Check TypeScript
npm run lint                  # Lint code
```

### Testing

```bash
# Test with cURL
curl "http://localhost:3001/api/weather?city=London"
curl "http://localhost:3001/health"

# View logs
docker-compose logs -f server
docker-compose logs -f redis
```

## 🔑 Environment Variables

### Server (.env)

```env
NODE_ENV=development
PORT=3001
WEATHER_API_KEY=your_key_here      ← GET FROM OPENWEATHER.ORG
WEATHER_API_URL=https://api.openweathermap.org/data/2.5/weather
REDIS_URL=redis://localhost:6379
CACHE_EXPIRY=43200                 # 12 hours
```

### Client (.env)

```env
REACT_APP_API_URL=http://localhost:3001
```

## 🎯 Key Concepts at a Glance

### Dependency Injection

```typescript
// Bad: Hard to test
class WeatherService {
  private api = new ExternalWeatherService();
}

// Good: Easy to test
class WeatherService {
  constructor(private api: IWeatherService) {}
}
```

### Caching Strategy

```
Request → Check Redis → Hit? Return : Miss → Call API → Cache → Return
  (5ms)     (5ms)      YES  (5ms)  NO  (200ms)  (10ms)  (200ms)
```

### Error Handling

```
Try-Catch → Custom AppError → HTTP Status Code → JSON Response
```

### TypeScript Benefits

```typescript
// Compile-time errors caught here (not runtime!)
const data: WeatherData = {
  city: "London",
  temperature: 15,
  // Missing: humidity, pressure, etc. → TS Error!
};
```

## 📊 Data Model

```typescript
interface WeatherData {
  city: string; // "London"
  temperature: number; // 15.2
  feelsLike: number; // 14.5
  humidity: number; // 72
  pressure: number; // 1013
  description: string; // "partly cloudy"
  windSpeed: number; // 4.5
}
```

## 🔗 API Endpoints Summary

| Method | Endpoint            | Purpose          | Status Code |
| ------ | ------------------- | ---------------- | ----------- |
| GET    | /health             | Health check     | 200         |
| GET    | /api/weather?city=X | Weather by query | 200/400/404 |
| GET    | /api/weather/:city  | Weather by path  | 200/400/404 |

## 📈 Component Hierarchy

```
App
├── WeatherSearchForm
│   ├── TextField (input)
│   ├── Button (search)
│   ├── CircularProgress (loading)
│   ├── Alert (error)
│   └── WeatherDisplay
│       ├── Card
│       ├── Typography (city)
│       ├── Chip (description)
│       └── Grid (4 metric boxes)
│           ├── Box + Icon + Temperature
│           ├── Box + Icon + Humidity
│           ├── Box + Icon + Wind Speed
│           └── Box + Icon + Pressure
```

## 🔐 Security Layers

```
Git Commit
  ↓
Husky Pre-Commit Hook
  ├─→ Check .env not committed
  ├─→ Validate WEATHER_API_KEY exists
  └─→ Allow/Block commit
  ↓
Server Startup
  ├─→ Load .env file
  ├─→ Validate required variables
  └─→ Throw error if missing
  ↓
API Request
  ├─→ Validate input
  ├─→ Sanitize data
  └─→ Handle errors safely (no secrets exposed)
```

## ⚡ Performance Tips

```
Cold Start (First Request)
  Time: ~200ms
  Path: API Call → External API → Cache → Return

Warm Hit (Cached Request)
  Time: ~5ms
  Path: Cache Hit → Return

Optimal Configuration
  CACHE_EXPIRY=43200    # 12 hours
  Redis MAXMEMORY=256MB
  Node MEMORY=512MB
```

## 🐛 Debugging Checklist

```
❌ API not responding?
  ✓ Check: docker-compose ps
  ✓ Check: docker-compose logs server
  ✓ Check: PORT=3001 in server/.env

❌ Redis connection failed?
  ✓ Check: docker-compose ps redis
  ✓ Check: npm run docker:up
  ✓ Test: docker-compose exec redis redis-cli ping

❌ Module not found?
  ✓ Check: npm install
  ✓ Check: rm -rf node_modules && npm install

❌ TypeScript errors?
  ✓ Check: npm run type-check
  ✓ Check: npm run build

❌ Git commit blocked?
  ✓ Check: cp server/.env.example server/.env
  ✓ Check: Add WEATHER_API_KEY value
  ✓ Check: .env in .gitignore
```

## 📚 Documentation Quick Links

| Document                                 | Best For              |
| ---------------------------------------- | --------------------- |
| [INDEX.md](INDEX.md)                     | Navigation & overview |
| [QUICKSTART.md](QUICKSTART.md)           | 5-minute setup        |
| [README.md](README.md)                   | Complete docs         |
| [ARCHITECTURE.md](ARCHITECTURE.md)       | Design patterns       |
| [DEVELOPMENT.md](DEVELOPMENT.md)         | Coding guide          |
| [DEPLOYMENT.md](DEPLOYMENT.md)           | Production setup      |
| [API_EXAMPLES.md](API_EXAMPLES.md)       | API usage             |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Executive summary     |

## 🎓 Learning Paths by Role

### Frontend Developer

1. Read [client/README.md](client/README.md)
2. Explore [client/src/components](client/src/components)
3. Study [DEVELOPMENT.md](DEVELOPMENT.md)

### Backend Developer

1. Read [server/README.md](server/README.md)
2. Explore [server/src/services](server/src/services)
3. Study [ARCHITECTURE.md](ARCHITECTURE.md)

### DevOps Engineer

1. Read [DEPLOYMENT.md](DEPLOYMENT.md)
2. Review docker-compose files
3. Setup monitoring

### Project Manager

1. Read [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
2. Check [README.md](README.md) features
3. Review documentation index

## 🚀 Getting Started Timeline

```
Day 1:
  09:00 - Read QUICKSTART (5 min)
  09:05 - Run npm install (5 min)
  09:10 - Get API key (5 min)
  09:15 - Configure .env (5 min)
  09:20 - npm run docker:up (1 min)
  09:21 - npm run dev (1 min)
  09:22 - Test in browser (5 min)
  09:27 - Read DEVELOPMENT (15 min)
  09:42 - First development task! ✅

Day 2-3:
  - Review ARCHITECTURE (20 min)
  - Study code structure (30 min)
  - Add features (ongoing)
  - Reference documentation as needed
```

## ✨ Golden Rules

1. **Never commit .env files** - Husky will block it
2. **Always use interfaces** - Type safety first
3. **Keep functions small** - Single responsibility
4. **Cache when possible** - Use Redis
5. **Validate inputs** - Trust nothing
6. **Log errors** - Use unique request IDs
7. **Use TypeScript** - Catch errors early
8. **Document code** - Help future you
9. **Test locally** - Before deploying
10. **Follow patterns** - Consistency matters

---

**Visual Guide v1.0** | Last Updated: Feb 7, 2024 | Status: ✅ Complete
