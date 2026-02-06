# Weather API - Usage Examples

## API Endpoints Reference

### About the Backend API

The Weather API serves as a wrapper around the Visual Crossing Weather API, providing:

- **Response mapping** from Visual Crossing format to a simplified format
- **Redis caching** for improved performance
- **Error handling** with proper HTTP status codes
- **Request validation** and sanitization

Visual Crossing Weather API Documentation: https://www.visualcrossing.com/resources/documentation/weather-api/

```http
GET /api/weather?city=London
```

**cURL**

```bash
curl -X GET "http://localhost:3001/api/weather?city=London" \
  -H "Content-Type: application/json"
```

**JavaScript/Fetch**

```javascript
const response = await fetch("http://localhost:3001/api/weather?city=London");
const data = await response.json();
console.log(data);
```

**Python/Requests**

```python
import requests

response = requests.get('http://localhost:3001/api/weather', params={'city': 'London'})
data = response.json()
print(data)
```

**Response (Success 200)**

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

### 2. Get Weather by Path Parameter

```http
GET /api/weather/:city
```

**cURL**

```bash
curl -X GET "http://localhost:3001/api/weather/Paris"
```

**JavaScript/Fetch**

```javascript
const city = "Paris";
const response = await fetch(`http://localhost:3001/api/weather/${city}`);
const data = await response.json();
console.log(data);
```

**Python/Requests**

```python
import requests

city = 'Paris'
response = requests.get(f'http://localhost:3001/api/weather/{city}')
data = response.json()
print(data)
```

### 3. Health Check Endpoint

```http
GET /health
```

**cURL**

```bash
curl -X GET "http://localhost:3001/health"
```

**Response (Success 200)**

```json
{
  "status": "ok"
}
```

## Error Handling

### City Not Found (Invalid City)

**Request**

```bash
curl "http://localhost:3001/api/weather?city=InvalidCityName123"
```

**Response (400 or 404)**

```json
{
  "error": "City not found",
  "details": {
    "cod": "404"
  }
}
```

### Missing City Parameter

**Request**

```bash
curl "http://localhost:3001/api/weather"
```

**Response (400)**

```json
{
  "error": "City parameter is required and must be a string"
}
```

### Server Error (Internal Error)

**Response (500)**

```json
{
  "error": "Internal server error",
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

## Client Implementation Examples

### React Component

```typescript
import React, { useState } from 'react';
import { useWeather } from './hooks/useWeather';

export function WeatherWidget() {
  const [city, setCity] = useState<string>('');
  const { data, isLoading, error } = useWeather(city);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Component will automatically fetch when city changes
  };

  return (
    <div>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Enter city..."
          onChange={(e) => setCity(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      {data && (
        <div>
          <h2>{data.city}</h2>
          <p>Temperature: {data.temperature}°C</p>
          <p>Feels like: {data.feelsLike}°C</p>
          <p>Humidity: {data.humidity}%</p>
          <p>Wind Speed: {data.windSpeed} m/s</p>
        </div>
      )}
    </div>
  );
}
```

### Vanilla JavaScript

```javascript
async function getWeather(city) {
  try {
    const response = await fetch(`http://localhost:3001/api/weather?city=${encodeURIComponent(city)}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching weather:", error);
    throw error;
  }
}

// Usage
getWeather("London")
  .then((data) => {
    console.log(`Weather in ${data.city}: ${data.temperature}°C`);
    document.getElementById("weather").innerHTML = `
      <h2>${data.city}</h2>
      <p>Temperature: ${data.temperature}°C</p>
      <p>Description: ${data.description}</p>
    `;
  })
  .catch((error) => {
    document.getElementById("weather").innerHTML = `<p>Error: ${error.message}</p>`;
  });
```

### Node.js/Express

```javascript
const axios = require("axios");

const weatherApiClient = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 5000,
});

async function getWeatherData(city) {
  try {
    const response = await weatherApiClient.get("/api/weather", {
      params: { city },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("API error:", error.response.data);
    } else {
      console.error("Request error:", error.message);
    }
    throw error;
  }
}

// Usage
app.get("/weather/:city", async (req, res) => {
  try {
    const data = await getWeatherData(req.params.city);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});
```

### Python/Flask Integration

```python
import requests
from flask import Flask, jsonify, request

app = Flask(__name__)
WEATHER_API = 'http://localhost:3001/api/weather'

@app.route('/api/weather/<city>')
def get_weather(city):
    try:
        response = requests.get(WEATHER_API, params={'city': city}, timeout=5)
        response.raise_for_status()
        return jsonify(response.json())
    except requests.exceptions.RequestException as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)
```

### Java/Spring Boot

```java
import org.springframework.web.client.RestTemplate;
import org.springframework.stereotype.Service;

@Service
public class WeatherService {
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String API_URL = "http://localhost:3001/api/weather";

    public WeatherData getWeather(String city) {
        String url = API_URL + "?city=" + city;
        try {
            return restTemplate.getForObject(url, WeatherData.class);
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch weather: " + e.getMessage());
        }
    }
}
```

## Batch Requests

### Multiple Cities

```javascript
async function getWeatherForCities(cities) {
  const promises = cities.map((city) =>
    fetch(`http://localhost:3001/api/weather?city=${city}`)
      .then((r) => r.json())
      .catch((error) => ({ error: city, message: error.message })),
  );

  return Promise.all(promises);
}

// Usage
getWeatherForCities(["London", "Paris", "Tokyo"]).then((results) => console.log(results));
```

## Performance Considerations

### Caching Benefits

The API automatically caches results for 12 hours:

```javascript
// First call: Fetches from external API (~200ms)
await getWeather("London");

// Second call: Returns from cache (~5ms)
await getWeather("London");

// After 12 hours: Fetches fresh data
```

### Request Rate Limiting

For production use with many requests:

```bash
# Use caching headers
curl -i "http://localhost:3001/api/weather?city=London"

# Response includes cache info (if implemented)
```

## Integration Patterns

### 1. Real-time Weather Dashboard

```typescript
setInterval(async () => {
  const cities = ["London", "Paris", "Tokyo"];
  const weatherData = await Promise.all(cities.map((city) => getWeather(city)));
  updateDashboard(weatherData);
}, 300000); // Update every 5 minutes
```

### 2. Weather Alert System

```typescript
async function checkWeatherAlerts(cities) {
  for (const city of cities) {
    const weather = await getWeather(city);

    if (weather.temperature > 35) {
      sendAlert(`⚠️ Heat warning in ${city}: ${weather.temperature}°C`);
    }

    if (weather.windSpeed > 50) {
      sendAlert(`⚠️ Strong winds in ${city}: ${weather.windSpeed} m/s`);
    }
  }
}
```

### 3. Weather Comparison

```typescript
async function compareWeather(cities) {
  const results = await Promise.all(cities.map((city) => getWeather(city)));

  const hottest = results.reduce((prev, current) => (prev.temperature > current.temperature ? prev : current));

  const mostHumid = results.reduce((prev, current) => (prev.humidity > current.humidity ? prev : current));

  return { hottest, mostHumid };
}
```

## Testing the API

### Using Postman

1. Create new request
2. Method: GET
3. URL: `http://localhost:3001/api/weather?city=London`
4. Click Send

### Using curl with Variables

```bash
#!/bin/bash

CITY=${1:-London}
API_URL="http://localhost:3001"

echo "Fetching weather for $CITY..."
curl -s "$API_URL/api/weather?city=$CITY" | jq '.'
```

### Automated Testing Script

```bash
#!/bin/bash

# Test valid city
echo "Test 1: Valid city"
curl -s "http://localhost:3001/api/weather?city=London" | jq '.'

# Test invalid city
echo -e "\nTest 2: Invalid city"
curl -s "http://localhost:3001/api/weather?city=InvalidCity123" | jq '.'

# Test missing parameter
echo -e "\nTest 3: Missing parameter"
curl -s "http://localhost:3001/api/weather" | jq '.'

# Test health endpoint
echo -e "\nTest 4: Health check"
curl -s "http://localhost:3001/health" | jq '.'
```

## Webhooks & Notifications (Advanced)

```typescript
// Example: Send weather updates via webhook
async function sendWeatherWebhook(city, webhookUrl) {
  const weather = await getWeather(city);

  const payload = {
    timestamp: new Date().toISOString(),
    city: weather.city,
    temperature: weather.temperature,
    description: weather.description,
  };

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
```

## Debugging

### Enable Request Logging

Server logs all requests with unique IDs:

```bash
docker-compose logs -f server | grep "GET /api/weather"
```

### Format

```
[2024-02-07T10:30:45.123Z] 550e8400-e29b-41d4-a716-446655440000 - GET /api/weather
[2024-02-07T10:30:45.456Z] 550e8400-e29b-41d4-a716-446655440000 - 200 (333ms)
```

### Extract Request ID

Use request ID for debugging:

```bash
REQUEST_ID="550e8400-e29b-41d4-a716-446655440000"
docker-compose logs server | grep "$REQUEST_ID"
```

---

For more details, see:

- [README.md](README.md) - Project overview
- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture & patterns
- [server/README.md](server/README.md) - Server documentation
- [client/README.md](client/README.md) - Client documentation
