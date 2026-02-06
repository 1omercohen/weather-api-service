# Weather API - Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- OpenWeather API key
- Basic understanding of Docker

## Local Docker Deployment

### 1. Build the Application

```bash
# Build server
cd server
npm install
npm run build
cd ..

# Build client (if needed)
cd client
npm install
npm run build
cd ..
```

### 2. Configure Environment

```bash
# Copy and configure environment
cp server/.env.example server/.env

# Edit server/.env
WEATHER_API_KEY=your_actual_key_here
NODE_ENV=production
```

### 3. Start with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f server
docker-compose logs -f redis
```

### 4. Verify Deployment

```bash
# Check server health
curl http://localhost:3001/health

# Test API
curl "http://localhost:3001/api/weather?city=London"
```

## Docker File Structure

### Dockerfile (Server)

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy built application
COPY dist ./dist

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', ...)"

# Start application
CMD ["node", "dist/index.js"]
```

### Docker Compose Services

1. **Redis Container**
   - Image: `redis:7-alpine`
   - Port: 6379
   - Volume: `redis_data` (persistent)
   - Health Check: Built-in

2. **Server Container**
   - Build: From Dockerfile
   - Port: 3001
   - Environment: From `.env` file
   - Depends on: Redis (healthy)
   - Restart: unless-stopped

## Production Checklist

- [ ] API key is secure (in `.env`, not in code)
- [ ] `NODE_ENV=production` is set
- [ ] All dependencies are pinned to specific versions
- [ ] Health checks are configured
- [ ] Logs are being collected
- [ ] Redis persistence is enabled
- [ ] Container restart policy is set
- [ ] Network isolation is configured
- [ ] Secrets are not in version control
- [ ] Database backups are planned

## Managing Containers

### Start Services

```bash
# Start in background
docker-compose up -d

# Start with logs
docker-compose up
```

### Stop Services

```bash
# Stop containers
docker-compose stop

# Stop and remove containers
docker-compose down

# Remove volumes too
docker-compose down -v
```

### View Logs

```bash
# All logs
docker-compose logs

# Follow server logs
docker-compose logs -f server

# Last 100 lines
docker-compose logs --tail=100
```

### Execute Commands

```bash
# Run command in server
docker-compose exec server npm run build

# Connect to Redis
docker-compose exec redis redis-cli

# Shell access
docker-compose exec server sh
```

## Monitoring

### Check Container Health

```bash
# Check status
docker ps

# Check specific container
docker inspect weather-api-server --format='{{.State.Health.Status}}'
```

### View Resource Usage

```bash
# Real-time stats
docker stats

# Specific container
docker stats weather-api-server
```

### Check Logs for Errors

```bash
# Server errors
docker-compose logs server | grep -i error

# Redis errors
docker-compose logs redis | grep -i error
```

## Scaling

### Horizontal Scaling (Multiple Server Instances)

```yaml
# docker-compose.yml
services:
  server-1:
    # ... existing config
    ports:
      - "3001:3001"

  server-2:
    # Copy of server but different port
    ports:
      - "3002:3001"
    depends_on:
      redis:
        condition: service_healthy
```

### Load Balancing

Use Nginx as reverse proxy (advanced):

```nginx
upstream weather-api {
    server server-1:3001;
    server server-2:3001;
}

server {
    listen 80;

    location / {
        proxy_pass http://weather-api;
    }
}
```

## Backup & Recovery

### Redis Data Backup

```bash
# Backup Redis data
docker-compose exec redis redis-cli BGSAVE

# Copy backup from container
docker cp weather-api-redis:/data/dump.rdb ./redis-backup.rdb
```

### Restore Redis Data

```bash
# Copy backup to container
docker cp redis-backup.rdb weather-api-redis:/data/

# Restart Redis
docker-compose restart redis
```

## Environment Variables

### Production Settings

```env
# Server
NODE_ENV=production
PORT=3001
WEATHER_API_KEY=your_production_key

# API
WEATHER_API_URL=https://api.openweathermap.org/data/2.5/weather

# Cache
CACHE_EXPIRY=43200    # 12 hours

# Redis (Docker Compose will provide this)
REDIS_URL=redis://redis:6379
```

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs server

# Common issues:
# 1. Missing .env file
cp server/.env.example server/.env

# 2. Port already in use
lsof -i :3001

# 3. Image build failed
docker-compose build --no-cache server
```

### Redis Connection Failed

```bash
# Check Redis is running
docker-compose ps redis

# Test Redis connection
docker-compose exec server node -e "
  const redis = require('redis');
  redis.createClient({url: 'redis://redis:6379'})
    .connect()
    .then(() => console.log('OK'))
    .catch(err => console.error('Error:', err.message))
"
```

### API Not Responding

```bash
# Check server is running
docker-compose ps server

# Check logs
docker-compose logs server --tail=50

# Test health endpoint
curl http://localhost:3001/health

# Check port binding
docker port weather-api-server
```

### High Memory Usage

```bash
# Check resource usage
docker stats

# Limit container resources
docker-compose.yml:
services:
  server:
    # ... existing config
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
```

## Security Best Practices

1. **Never commit `.env` files**

   ```bash
   # Verify .env is in .gitignore
   cat .gitignore | grep .env
   ```

2. **Use read-only file systems**

   ```yaml
   server:
     read_only: true
     tmpfs:
       - /tmp
   ```

3. **Run as non-root user**

   ```dockerfile
   RUN addgroup -g 1001 -S nodejs
   RUN adduser -S nodejs -u 1001
   USER nodejs
   ```

4. **Limit network exposure**

   ```yaml
   services:
     server:
       networks:
         - weather-network # Internal network

   # Don't expose Redis to external network
   redis:
     networks:
       - weather-network
   ```

## Updating the Application

### Update Code

```bash
# Stop current deployment
docker-compose down

# Update code
git pull origin main

# Rebuild and start
npm run build
docker-compose up -d
```

### Zero-Downtime Update (Advanced)

```bash
# Build new image
docker-compose build --no-cache server

# Start new instance
docker-compose up -d server

# Wait for health check
sleep 30

# Remove old instance
docker-compose down
```

## Monitoring & Alerting

### Set Up Log Aggregation

```bash
# Option 1: Send logs to file
docker-compose logs > logs/weather-api.log

# Option 2: Stream to external service
docker-compose logs -f | tee logs/weather-api.log | nc logserver.com 5000
```

### Health Check Monitoring

```bash
#!/bin/bash
# Monitor health endpoint
while true; do
  status=$(curl -s http://localhost:3001/health)
  if [[ "$status" != *"ok"* ]]; then
    echo "API is down! $(date)" >> health-alerts.log
    # Send alert email/Slack
  fi
  sleep 60
done
```

## Performance Optimization

### Increase Cache TTL for Production

```env
# 24 hours caching
CACHE_EXPIRY=86400
```

### Optimize Redis Persistence

```yaml
redis:
  command: redis-server --appendonly yes --appendfsync everysec
```

### Add Request Compression

Update server code to add compression middleware:

```typescript
app.use(compression());
```

## Cost Optimization

### Resource Limits

```yaml
server:
  deploy:
    resources:
      limits:
        cpus: "0.5" # Half CPU
        memory: 256M # 256MB RAM
      reservations:
        cpus: "0.25"
        memory: 128M
```

### Auto-scaling (Kubernetes/Docker Swarm)

Document here if using advanced orchestration.

## Conclusion

This deployment setup provides:

- ✅ Reproducible environments
- ✅ Easy scaling
- ✅ Automatic restarts
- ✅ Health monitoring
- ✅ Data persistence
- ✅ Secure configuration

For production use, consider:

- Setting up a reverse proxy (Nginx/HAProxy)
- Implementing centralized logging
- Setting up monitoring/alerting
- Using a managed Redis service
- Implementing CI/CD pipeline
