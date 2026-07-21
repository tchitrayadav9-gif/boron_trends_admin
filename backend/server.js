import dotenv from 'dotenv';
// Load environment variables early
dotenv.config();

import app from './app.js';

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Boron Trends Admin API Server Running           `);
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  Listening on Port: ${PORT}                      `);
  console.log(`  API Docs: http://localhost:${PORT}/api/admin    `);
  console.log(`==================================================`);
});

// Handle termination gracefully
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});
