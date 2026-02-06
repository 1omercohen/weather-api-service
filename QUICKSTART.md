# Weather API - Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies

```bash
cd /Users/omercohen/projects/weather-api
npm install
```

### Step 2: Get API Key

1. Visit https://www.visualcrossing.com/weather-api
2. Sign up for free account
3. Get your API key from dashboard

### Step 3: Configure Environment

```bash
# Copy environment file
cp server/.env.example server/.env

# Edit and add your API key
nano server/.env
# Add: WEATHER_API_KEY=your_key_here
```

### Step 4: Setup Git Hooks

```bash
npm run prepare
chmod +x .husky/pre-commit
chmod +x .husky/prepare-commit-msg
```

### Step 5: Start Services

```bash
# Terminal 1: Start Redis
npm run docker:up

# Terminal 2: Start Server & Client
npm run dev
```

### Step 6: Access Application

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Common Commands

```bash
# Development
npm run dev              # Start all in development

# Docker
npm run docker:up       # Start Redis
npm run docker:down     # Stop Redis
npm run docker:logs     # View Redis logs

# Individual services
npm run server:start    # Start TypeScript server
npm run client:start    # Start React client

# Build for production
npm run build           # Build server & client
npm start              # Run production server
```

## Project Layout

```
weather-api/
├── server/    # TypeScript API
├── client/    # React UI
└── docs/      # Documentation
```

## Testing the API

```bash
# Fetch weather for any city
curl "http://localhost:3001/api/weather?city=London"

# Response:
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

## Troubleshooting

| Issue                   | Solution                                          |
| ----------------------- | ------------------------------------------------- |
| API Key Error           | Check `WEATHER_API_KEY` in `server/.env`          |
| Redis Connection Failed | Run `npm run docker:up` first                     |
| Port Already in Use     | Change `PORT` in `server/.env`                    |
| Build Errors            | Delete `node_modules` and run `npm install` again |

## Key Features

✅ **Production Ready**

- Full TypeScript type safety
- Error handling
- Graceful shutdown
- Security best practices

✅ **Best Practices**

- SOLID principles
- DRY code
- Dependency injection
- Clear architecture

✅ **Modern Stack**

- TypeScript
- Express.js
- React + Material UI
- Redis caching
- Docker

✅ **Security**

- Husky pre-commit hooks
- Environment validation
- Secret protection
- Input validation

## Design Patterns

- **Dependency Injection**: Services are injected, not instantiated
- **Repository Pattern**: Data access abstraction
- **Factory Pattern**: Service creation in app.ts
- **Singleton Pattern**: Redis client instance
- **Observer Pattern**: React hooks and React Query

## Next Steps

1. ✅ Installation complete
2. ✅ Environment configured
3. ✅ Services running
4. **→ Customize and deploy**

## Need Help?

1. Check [README.md](README.md) for full documentation
2. Review [server/README.md](server/README.md) for API details
3. Review [client/README.md](client/README.md) for UI details
4. Check console logs for errors
5. Verify environment variables

Enjoy! 🚀
