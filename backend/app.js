require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const apiV1Router = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { getHealthStatus } = require('./utils/healthCheck');
const { renderPublicProfileOg, renderPublicStatusOg } = require('./controllers/ssrController');

const app = express();
const frontendDistPath = path.resolve(__dirname, '..', 'frontend', 'dist');
const frontendIndexPath = path.join(frontendDistPath, 'index.html');

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com'],
        connectSrc: ["'self'", 'https://res.cloudinary.com'],
      },
    },
  })
);

const devOrigins = [
  env.clientUrl,
  env.baseUrl,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(
  cors({
    origin: env.isProd ? env.baseUrl : devOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Health check
app.get('/health', async (_req, res) => {
  const { httpStatus, body } = await getHealthStatus();
  res.status(httpStatus).json(body);
});

// API v1
app.use('/api/v1', apiV1Router);

// API 404 fallback
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'API endpoint not found',
    },
  });
});

// Serve built frontend static assets
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath, { index: false }));
}

// Server-rendered OG meta tag shells for social crawlers & visitors
app.get('/:slug/s/:statusId', renderPublicStatusOg);
app.get('/:slug', renderPublicProfileOg);

// SPA fallback for /, /login, /register, /dashboard, /admin, etc.
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path === '/health') {
    return next();
  }
  if (fs.existsSync(frontendIndexPath)) {
    return res.sendFile(frontendIndexPath);
  }
  return next();
});

app.use(errorHandler);

module.exports = app;
