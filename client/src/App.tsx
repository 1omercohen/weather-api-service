import React from 'react';
import { Container, Box, Typography } from '@mui/material';
import CloudIcon from '@mui/icons-material/Cloud';
import { WeatherSearchForm } from './components/WeatherSearchForm';
import './App.css';

function App() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ mb: 4, textAlign: 'center', color: '#fff' }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <CloudIcon sx={{ fontSize: 64 }} />
          </Box>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Weather API
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Search for weather information in any city
          </Typography>
        </Box>

        <Box
          sx={{
            backgroundColor: '#fff',
            borderRadius: 2,
            p: 4,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
          }}
        >
          <WeatherSearchForm />
        </Box>
      </Container>
    </Box>
  );
}

export default App;
