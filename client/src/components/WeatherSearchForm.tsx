import React, { useState } from 'react';
import {
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useWeather } from '../hooks/useWeather';
import { WeatherDisplay } from './WeatherDisplay';

export const WeatherSearchForm: React.FC = () => {
  const [searchCity, setSearchCity] = useState<string>('');
  const [city, setCity] = useState<string | null>(null);
  const { data: weather, isLoading, error } = useWeather(city);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchCity.trim()) {
      setCity(searchCity);
    }
  };

  return (
    <Box>
      <form onSubmit={handleSearch}>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <TextField
            fullWidth
            placeholder="Enter city name (e.g., London)"
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            disabled={isLoading}
            variant="outlined"
            size="small"
          />
          <Button
            variant="contained"
            type="submit"
            disabled={isLoading || !searchCity.trim()}
            sx={{ whiteSpace: 'nowrap' }}
            startIcon={<SearchIcon />}
          >
            Search
          </Button>
        </Box>
      </form>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error instanceof Error ? error.message : 'Failed to fetch weather data. Please try again.'}
        </Alert>
      )}

      {weather && <WeatherDisplay weather={weather} />}
    </Box>
  );
};
