# Visual Crossing Weather API Integration Guide

## 📌 Overview

The Weather API now uses **Visual Crossing Weather API** as its 3rd party weather data provider.

**API Provider:** Visual Crossing  
**Website:** https://www.visualcrossing.com/weather-api  
**Pricing:** Free tier available  
**Units:** Metric (°C, m/s, hPa)

## 🔑 Getting Your API Key

### Step 1: Sign Up

1. Visit https://www.visualcrossing.com/weather-api
2. Click "Sign Up" or "Get Free Key"
3. Create your account

### Step 2: Get API Key

1. Log into your Visual Crossing account
2. Navigate to "Account" section
3. Copy your API key

### Step 3: Configure in Project

```bash
# Edit server/.env
WEATHER_API_KEY=paste_your_key_here
```

## 📡 API Endpoint

### Our Wrapper Endpoint

```
GET /api/weather?city=London
GET /api/weather/Paris
```

### Visual Crossing Raw Endpoint

```
https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/{location}
```

**Query Parameters:**

- `unitGroup=metric` - Use metric units (°C, m/s)
- `contentType=json` - Return JSON format
- `key={API_KEY}` - Your API key

## 📊 Data Mapping

### Visual Crossing Response Structure

```json
{
  "resolvedAddress": "Paris, France",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "timezone": "Europe/Paris",
  "tzoffset": 1.0,
  "currentConditions": {
    "temp": 15.2,
    "feelslike": 14.5,
    "humidity": 72,
    "pressure": 1013.25,
    "conditions": "Partly cloudy",
    "windspeed": 4.5,
    ...
  },
  "days": [...]
}
```

### Our Simplified Response

```json
{
  "city": "Paris, France",
  "temperature": 15.2,
  "feelsLike": 14.5,
  "humidity": 72,
  "pressure": 1013,
  "description": "Partly cloudy",
  "windSpeed": 4.5
}
```

### Field Mapping

| Visual Crossing              | Our API     | Type   |
| ---------------------------- | ----------- | ------ |
| resolvedAddress              | city        | string |
| currentConditions.temp       | temperature | number |
| currentConditions.feelslike  | feelsLike   | number |
| currentConditions.humidity   | humidity    | number |
| currentConditions.pressure   | pressure    | number |
| currentConditions.conditions | description | string |
| currentConditions.windspeed  | windSpeed   | number |

## 🔄 Request Flow

```
Client Request: /api/weather?city=London
        ↓
WeatherController (validates input)
        ↓
WeatherService (checks cache)
        ↓
Cache HIT? ──YES──→ Return cached data (5ms)
        │
        NO
        ↓
ExternalWeatherService
        ↓
Visual Crossing API
        ↓
map currentConditions to WeatherData
        ↓
Cache result (12 hours)
        ↓
Return to client (200-300ms)
```

## 🧪 Testing the Integration

### Using cURL

**Test with Paris:**

```bash
curl "http://localhost:3001/api/weather?city=Paris"
```

**Test with New York:**

```bash
curl "http://localhost:3001/api/weather?city=New%20York"
```

**Test with Different Locations:**

```bash
# London, UK
curl "http://localhost:3001/api/weather?city=London"

# Tokyo, Japan
curl "http://localhost:3001/api/weather?city=Tokyo"

# Sydney, Australia
curl "http://localhost:3001/api/weather?city=Sydney"

# São Paulo, Brazil
curl "http://localhost:3001/api/weather?city=S%C3%A3o%20Paulo"
```

### Using JavaScript

```javascript
async function getWeather(city) {
  const response = await fetch(`http://localhost:3001/api/weather?city=${encodeURIComponent(city)}`);
  const data = await response.json();
  console.log(data);
}

getWeather("London").then((data) => {
  console.log(`Temperature: ${data.temperature}°C`);
  console.log(`Condition: ${data.description}`);
});
```

### Using Python

```python
import requests

response = requests.get('http://localhost:3001/api/weather', params={'city': 'London'})
data = response.json()

print(f"Temperature: {data['temperature']}°C")
print(f"Feels like: {data['feelsLike']}°C")
print(f"Humidity: {data['humidity']}%")
print(f"Wind Speed: {data['windSpeed']} m/s")
```

## 🔐 Environment Configuration

### Server Environment (.env)

```env
# Visual Crossing API
WEATHER_API_KEY=YOUR_ACTUAL_KEY_HERE
WEATHER_API_URL=https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline
CACHE_EXPIRY=43200  # 12 hours

# Server
NODE_ENV=development
PORT=3001
REDIS_URL=redis://localhost:6379
```

### Example .env File

```env
NODE_ENV=development
PORT=3001
WEATHER_API_KEY=NQW93TBAAWYAU33P4CE6VRSXL
WEATHER_API_URL=https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline
REDIS_URL=redis://localhost:6379
CACHE_EXPIRY=43200
```

## 📖 Visual Crossing API Documentation

- **Main Docs:** https://www.visualcrossing.com/resources/documentation/weather-api/
- **API Reference:** https://www.visualcrossing.com/resources/documentation/weather-api/timeline-weather-api/
- **Pricing & Limits:** https://www.visualcrossing.com/pricing
- **Status Page:** https://status.visualcrossing.com/

## 🎯 Key Features of Visual Crossing API

### Free Tier Includes

✅ Historical data access  
✅ Real-time current conditions  
✅ Daily forecasts (up to 15 days)  
✅ Hourly forecasts  
✅ Detailed weather metrics  
✅ No API key rotation required  
✅ No request rate limiting for free tier

### Available Weather Data

- Temperature (current, feels like, min, max)
- Humidity
- Wind speed and direction
- Pressure
- Precipitation
- Snow depth
- Visibility
- Cloud cover
- UV index
- Weather conditions/description

## 🐛 Troubleshooting

### Invalid API Key

**Error:** 401 Unauthorized

```json
{
  "error": "Failed to fetch weather data"
}
```

**Solution:**

- Check your API key in `server/.env`
- Verify key is from Visual Crossing, not another service
- Copy key exactly without extra spaces

### Location Not Found

**Error:** No valid location found

```json
{
  "error": "Failed to fetch weather data"
}
```

**Solution:**

- Use full location name: "Paris, France" instead of just "Paris"
- Try with ISO country code: "London, GB"
- Use exact spelling of city name

### Rate Limiting (Production)

Visual Crossing free tier has generous limits, but for high-traffic apps:

- Consider upgrading to paid plan
- Implement Redis caching (already done in this project!)
- Cache results with 12-hour TTL

### API Response Mismatch

If Visual Crossing changes their response format:

1. Check [Visual Crossing API Documentation](https://www.visualcrossing.com/resources/documentation/weather-api/)
2. Update field mapping in `ExternalWeatherService.ts`
3. Update `mapResponseToWeatherData()` method

## 🔄 Example Direct API Call

If you want to test Visual Crossing API directly:

```javascript
// Direct call to Visual Crossing API
fetch("https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/Paris?unitGroup=metric&contentType=json&key=YOUR_API_KEY", {
  method: "GET",
})
  .then((response) => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then((data) => {
    console.log("Weather data:", data);
    console.log("Current temp:", data.currentConditions.temp);
    console.log("Condition:", data.currentConditions.conditions);
  })
  .catch((error) => {
    console.error("Error:", error);
  });
```

## 📊 API Response Example

### Visual Crossing Response (Full)

```json
{
  "queryCost": 1,
  "latitude": 48.8566,
  "longitude": 2.3522,
  "resolvedAddress": "Paris, Île-de-France, France",
  "timezone": "Europe/Paris",
  "tzoffset": 1.0,
  "description": "This period will see daily high temperatures improving.",
  "currentConditions": {
    "datetime": "15:45:00",
    "temp": 15.2,
    "feelslike": 14.5,
    "humidity": 72,
    "dew": 10.2,
    "precip": 0,
    "precipprob": 0,
    "preciptype": null,
    "snow": 0,
    "snowdepth": 0,
    "windspeed": 4.5,
    "winddir": 180,
    "pressure": 1013.25,
    "visibility": 10,
    "cloudcover": 50,
    "uvindex": 3,
    "conditions": "Partly cloudy",
    "icon": "partly-cloudy-day",
    "sunrise": "06:45:00",
    "sunset": "17:30:00"
  },
  "days": [
    // 15-day forecast array
  ]
}
```

### Our Simplified Response

```json
{
  "city": "Paris, Île-de-France, France",
  "temperature": 15.2,
  "feelsLike": 14.5,
  "humidity": 72,
  "pressure": 1013,
  "description": "Partly cloudy",
  "windSpeed": 4.5
}
```

## ✅ Implementation Checklist

- [x] ExternalWeatherService updated to use Visual Crossing
- [x] Environment configuration updated
- [x] API endpoint mapping configured
- [x] Response mapping implemented
- [x] Error handling in place
- [x] Documentation updated
- [x] Caching strategy maintained
- [x] Docker compose configured

## 🚀 Next Steps

1. **Get API Key** from https://www.visualcrossing.com/weather-api
2. **Configure** in `server/.env`
3. **Test** with `npm run dev`
4. **Verify** API calls work
5. **Deploy** to production

---

**Last Updated:** February 7, 2026  
**API Provider:** Visual Crossing Weather API  
**Integration Status:** ✅ Complete
