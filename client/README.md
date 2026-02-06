# Weather API - Client Documentation

## Architecture Overview

The client is built with React and Material UI, following component-based architecture:

```
App
└── WeatherSearchForm
    ├── Search input
    └── WeatherDisplay (conditional render)
```

## Component Structure

### App Component

- Main application wrapper
- Global styling with Material UI
- Purple gradient background
- Container layout

### WeatherSearchForm

- Search input field with city name
- Submit button with search icon
- Loading state handling
- Error display with Alert
- Conditional WeatherDisplay render

### WeatherDisplay

- Displays weather information
- Shows city name and weather description
- Large temperature display
- Grid of weather metrics (Humidity, Wind Speed, Pressure)
- Material UI Card layout

## Services

### WeatherApiClient

- Wraps Axios for API communication
- Centralized API endpoint configuration
- Error handling and logging
- Singleton pattern (single instance)

```typescript
// Usage
const weather = await weatherApiClient.getWeather("London");
```

## Custom Hooks

### useWeather

- React Query hook for data fetching
- Manages loading, error, and success states
- Caches data client-side
- Only enabled when city is provided
- Configurable stale time and cache time

```typescript
const { data, isLoading, error } = useWeather(city);
```

## File Structure

```
src/
├── components/
│   ├── WeatherSearchForm.tsx
│   └── WeatherDisplay.tsx
├── services/
│   └── weatherApiClient.ts
├── hooks/
│   └── useWeather.ts
├── types/
│   └── index.ts
├── App.tsx              // Main app component
├── App.css             // Global styles
├── index.tsx           // React Query & Theme setup
└── public/
    └── index.html      // HTML template
```

## Type Safety

### WeatherData Interface

```typescript
interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  windSpeed: number;
}
```

### ApiError Interface

```typescript
interface ApiError {
  error: string;
  details?: unknown;
}
```

## Material UI Usage

### Components Used

- `Container` - Max-width wrapper
- `Box` - Flexible layout box
- `Card` - Weather display container
- `CardContent` - Card content area
- `Grid` - Responsive grid layout
- `TextField` - Search input
- `Button` - Search button
- `Typography` - Text elements
- `Chip` - Weather description badge
- `Alert` - Error messages
- `CircularProgress` - Loading spinner

### Icons

- `CloudIcon` - App header
- `Thermostat` - Temperature
- `OpacityIcon` - Humidity
- `Air` - Wind speed
- `Gauge` - Pressure
- `SearchIcon` - Search button

## Styling Approach

**Theme Colors:**

- Primary: #667eea (Purple)
- Secondary: #764ba2 (Dark Purple)

**Custom Colors:**

- Temperature: #FF6B6B (Red)
- Humidity: #4ECDC4 (Teal)
- Wind: #45B7D1 (Blue)
- Pressure: #FFA07A (Light Salmon)

## Data Flow

1. User enters city name in search form
2. User clicks search button
3. `useWeather` hook is triggered with city name
4. React Query fetches data from API
5. WeatherDisplay component renders with data
6. All states (loading, error, success) handled

## Dependencies

### Core

- **react**: UI library
- **react-dom**: React DOM rendering
- **react-scripts**: Create React App build tools

### UI Framework

- **@mui/material**: Material Design components
- **@emotion/react**: CSS-in-JS for MUI
- **@emotion/styled**: Styled components for MUI

### Data Fetching

- **axios**: HTTP client
- **react-query**: Data fetching and caching

### Development

- **typescript**: Type checking
- **@types/\***: Type definitions

## Running the Client

### Development

```bash
npm start
```

Runs on http://localhost:3000

### Production Build

```bash
npm run build
```

Creates optimized build in `build/` folder

### Testing

```bash
npm test
```

## Environment Configuration

**Development:**

- API URL: http://localhost:3001 (from .env)
- React Query caching enabled
- Hot reload enabled

**Production:**

- API URL: From REACT_APP_API_URL env var
- Optimized bundle
- Source maps disabled

## Performance Optimizations

1. **React Query Caching**
   - Stale time: 5 minutes
   - Cache time: 10 minutes
   - Prevents unnecessary re-fetches

2. **Component Optimization**
   - Functional components with hooks
   - Proper dependency arrays
   - Conditional rendering

3. **Bundle Size**
   - Tree-shakeable Material UI imports
   - Code splitting via React.lazy (if needed)

## Responsive Design

Uses Material UI responsive grid:

- xs (mobile): 12 columns
- sm (tablet): 6 columns per metric
- md (desktop): 3 columns per metric
- lg (large): 3 columns per metric

## Error Handling

1. **API Errors**: Displayed in Alert component
2. **Loading States**: CircularProgress spinner
3. **Input Validation**: Button disabled when empty
4. **Network Errors**: User-friendly error messages

## Testing Considerations

When testing components:

- Mock `weatherApiClient`
- Mock `useWeather` hook
- Test loading, error, and success states
- Test user interactions
- Test form validation

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

Requires ES2020+ support for async/await and modern JavaScript features.
