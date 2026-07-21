import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import apiRouter from './routes/api.js';

const app = express();

// Security Middlewares
app.use(helmet());

// CORS configuration supporting credentials (cookies)
const allowedOrigins = [
  process.env.ADMIN_CLIENT_URL || 'http://localhost:5173',
  process.env.CUSTOMER_CLIENT_URL || 'http://localhost:3000'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    } else {
      return callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));

// Basic Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static folder for local file uploads (fallback)
app.use('/uploads', express.static('public/uploads'));

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date() });
});

// Admin API Routes
app.use('/api/admin', apiRouter);

// Fallback for Page Not Found (404)
app.use((req, res, next) => {
  res.status(404).json({ message: `API route not found: ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Global Error Handler:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
    error: process.env.NODE_ENV === 'production' ? {} : err.stack
  });
});

export default app;
