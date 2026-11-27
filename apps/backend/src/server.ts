import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/env.js';
import { apiRouter } from './routes/api.router.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

const helmetFn: any = (helmet as any).default || helmet;
const rateLimitFn: any = (rateLimit as any).default || (rateLimit as any).rateLimit || rateLimit;

// Security Headers with Helmet
app.use(
  helmetFn({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allows cross-origin image & asset embedding
    crossOriginEmbedderPolicy: false,
  })
);

// Production-ready CORS
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:8081',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'https://homedecorfurniture.in',
      'https://admin.homedecorfurniture.in',
      'https://shop.homedecorfurniture.in',
    ];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, server-to-server) or matching allowed origins
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed by CORS policy'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id', 'Cache-Control', 'Pragma', 'Expires', 'X-Requested-With'],
    credentials: true,
  })
);

// General Rate Limiter (Protects against DDoS / traffic spikes with humanized friendly messaging)
const generalLimiter = rateLimitFn({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // max 1000 requests per 15 mins per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'We are experiencing high visitor demand right now. Please take a brief moment and refresh to continue.' },
});
app.use('/api', generalLimiter);

// Strict Rate Limiter for Authentication (Brute force protection with humanized friendly messaging)
const authLimiter = rateLimitFn({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max 30 login/register attempts per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'For your security, sign-in attempts have been briefly paused. Please try again in 15 minutes, or reset your password if you need instant access.' },
});
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);
app.use('/api/v1/auth/forgot-password', authLimiter);
app.use('/api/v1/auth/reset-password', authLimiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure all API responses bypass browser/proxy caches for instant real-time synchronization
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');
  next();
});

// Serve Public Static Assets & Favicons directly for backend
app.use(express.static(path.join(__dirname, '../public')));
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/favicon.ico'));
});
app.get('/favicon.png', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/favicon.png'));
});

// Root Gateway Status Page with Favicon & Documentation Links
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Home Decor Furniture | REST API Gateway</title>
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="shortcut icon" href="/favicon.ico">
  <style>
    body {
      margin: 0;
      padding: 0;
      background: #0F1115;
      color: #F8F6F2;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
    }
    .card {
      background: #171A21;
      border: 1px solid #2B303D;
      border-radius: 16px;
      padding: 40px;
      max-width: 520px;
      width: 90%;
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
      text-align: center;
    }
    .logo-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: rgba(196, 164, 108, 0.12);
      border: 1px solid rgba(196, 164, 108, 0.3);
      padding: 6px 14px;
      border-radius: 9999px;
      color: #C4A46C;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.5px;
      margin-bottom: 20px;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      background: #22C55E;
      border-radius: 50%;
      box-shadow: 0 0 10px #22C55E;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 26px;
      letter-spacing: -0.5px;
      color: #FAF8F5;
    }
    p {
      color: #9CA3AF;
      font-size: 14px;
      line-height: 1.6;
      margin: 0 0 24px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 24px;
      text-align: left;
    }
    .grid-item {
      background: #1F242F;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid #2D3342;
    }
    .grid-label {
      font-size: 11px;
      text-transform: uppercase;
      color: #6B7280;
      letter-spacing: 0.5px;
    }
    .grid-val {
      font-size: 14px;
      font-weight: 600;
      color: #F3F4F6;
      margin-top: 4px;
    }
    .links {
      display: flex;
      gap: 10px;
      justify-content: center;
    }
    a {
      text-decoration: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      transition: all 0.2s;
    }
    .btn-gold {
      background: #C4A46C;
      color: #0F1115;
    }
    .btn-gold:hover {
      background: #D8B97F;
    }
    .btn-outline {
      background: transparent;
      color: #E5E7EB;
      border: 1px solid #374151;
    }
    .btn-outline:hover {
      background: #1F242F;
      border-color: #4B5563;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo-badge">
      <span class="pulse-dot"></span>
      REST API Gateway Active
    </div>
    <h1>Home Decor Furniture</h1>
    <p>Centralized REST API & Catalogue Services for Customer Storefront, Mobile App, and Executive Admin Dashboard.</p>
    
    <div class="grid">
      <div class="grid-item">
        <div class="grid-label">Status</div>
        <div class="grid-val" style="color: #4ADE80;">Operational (Live)</div>
      </div>
      <div class="grid-item">
        <div class="grid-label">Environment</div>
        <div class="grid-val">Production Ready</div>
      </div>
      <div class="grid-item">
        <div class="grid-label">Database</div>
        <div class="grid-val">MySQL (Synchronized)</div>
      </div>
      <div class="grid-item">
        <div class="grid-label">Catalogue Pieces</div>
        <div class="grid-val" style="color: #C4A46C;">223 Genuine Items</div>
      </div>
    </div>

    <div class="links">
      <a href="/api/v1" class="btn-gold">Explore Endpoints</a>
      <a href="/health" class="btn-outline">Health Check</a>
    </div>
  </div>
</body>
</html>`);
});

// Static file hosting for uploaded catalog imagery & public images
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));
app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use(express.static(path.join(__dirname, '../public')));

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Home Decor Furniture REST API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Live Database Diagnostic Endpoint
app.get('/api/v1/db-status', async (req, res) => {
  try {
    const rawUrl = process.env.DATABASE_URL || '';
    let host = 'not-configured';
    let database = 'not-configured';
    try {
      const u = new URL(rawUrl.replace(/^mysql:\/\//, 'http://'));
      host = u.host;
      database = u.pathname.replace(/^\//, '');
    } catch {}

    const { prisma } = await import('./lib/prisma.js');
    const count = await Promise.race([
      prisma.product.count(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Database query timed out (5s)')), 5000)),
    ]);

    res.json({
      success: true,
      status: 'connected',
      dbHost: host,
      database,
      productCount: count,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      status: 'error',
      message: err.message,
      configuredDbHost: process.env.DATABASE_URL ? (process.env.DATABASE_URL.split('@')[1] || '').split('?')[0] : 'none',
    });
  }
});


// API Documentation Metadata
app.get('/api/v1', (req, res) => {
  res.json({
    title: 'Home Decor Furniture REST API',
    version: 'v1',
    description: 'Powers Customer Storefront (Web), Admin Dashboard (Web), and Expo Mobile Application',
    endpoints: [
      '/api/v1/auth',
      '/api/v1/members',
      '/api/v1/roles',
      '/api/v1/products',
      '/api/v1/categories',
      '/api/v1/cart',
      '/api/v1/checkout',
      '/api/v1/orders',
      '/api/v1/quotations',
      '/api/v1/inventory',
      '/api/v1/delivery',
      '/api/v1/warranty',
      '/api/v1/reviews',
      '/api/v1/coupons',
      '/api/v1/cms',
      '/api/v1/reports',
      '/api/v1/settings',
    ],
  });
});

// Mount Central API Router
app.use('/api/v1', apiRouter);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint ${req.method} ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled Server Error:', err);
  } else {
    console.error(`[${new Date().toISOString()}] Server Error:`, err.message);
  }
  
  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && status === 500
      ? 'An unexpected error occurred. Please contact Home Decor Furniture support.'
      : err.message || 'Internal Server Error';

  res.status(status).json({
    success: false,
    message,
  });
});

// Start Server (only when not in Vercel serverless environment and not in test)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`✨ Home Decor Furniture REST API running on http://localhost:${config.port}`);
    console.log(`📦 Health check: http://localhost:${config.port}/health`);
    console.log(`📋 API Overview: http://localhost:${config.port}/api/v1`);
  });
}

// Global Process Resilience Handlers
process.on('unhandledRejection', (reason: any) => {
  console.error('[Backend Unhandled Rejection]:', reason?.message || reason);
});

process.on('uncaughtException', (err: any) => {
  console.error('[Backend Uncaught Exception]:', err?.message || err);
});

export default app;
