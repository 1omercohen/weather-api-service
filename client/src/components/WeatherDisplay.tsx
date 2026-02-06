import React from 'react';
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import {
  Thermostat,
  OpacityIcon,
  Air,
  Gauge,
} from '@mui/icons-material';
import { WeatherData } from '../types';

interface WeatherDisplayProps {
  weather: WeatherData;
}

export const WeatherDisplay: React.FC<WeatherDisplayProps> = ({ weather }) => {
  const weatherItems = [
    {
      icon: Thermostat,
      label: 'Temperature',
      value: `${weather.temperature}°C`,
      color: '#FF6B6B',
    },
    {
      icon: OpacityIcon,
      label: 'Humidity',
      value: `${weather.humidity}%`,
      color: '#4ECDC4',
    },
    {
      icon: Air,
      label: 'Wind Speed',
      value: `${weather.windSpeed} m/s`,
      color: '#45B7D1',
    },
    {
      icon: Gauge,
      label: 'Pressure',
      value: `${weather.pressure} hPa`,
      color: '#FFA07A',
    },
  ];

  return (
    <Card sx={{ mt: 2, backgroundColor: '#f5f5f5' }}>
      <CardContent>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" component="div" sx={{ mb: 1, fontWeight: 'bold' }}>
            {weather.city}
          </Typography>
          <Chip
            label={weather.description}
            color="primary"
            variant="outlined"
            sx={{ textTransform: 'capitalize' }}
          />
        </Box>

        <Typography variant="h2" sx={{ mb: 2, color: '#FF6B6B', fontWeight: 'bold' }}>
          {weather.temperature}°C
        </Typography>

        <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
          Feels like {weather.feelsLike}°C
        </Typography>

        <Grid container spacing={2}>
          {weatherItems.map((item) => {
            const Icon = item.icon;
            return (
              <Grid item xs={12} sm={6} md={3} key={item.label}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    p: 2,
                    backgroundColor: '#fff',
                    borderRadius: 1,
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Icon sx={{ color: item.color, fontSize: 32 }} />
                  <Box>
                    <Typography variant="caption" color="textSecondary">
                      {item.label}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {item.value}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </CardContent>
    </Card>
  );
};
