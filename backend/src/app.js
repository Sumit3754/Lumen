'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const authRouter = require('./routes/auth.routes');
const studentRouter = require('./routes/student');
const instructorRouter = require('./routes/instructor');

const app = express();

// Behind Vercel's proxy the client IP is in X-Forwarded-For; trust one hop
// so rate limiting counts real users instead of the proxy.
if (process.env.VERCEL || process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// CORS — CORS_ORIGIN may list several origins separated by commas
// (e.g. the production frontend URL and http://localhost:3001).
const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3001')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
app.use(cors({ origin: corsOrigins.length === 1 ? corsOrigins[0] : corsOrigins }));

// Body parsing — hard cap at 100 kb
app.use(express.json({ limit: '100kb' }));

// Request ID + access log
app.use(requestLogger);

// Global rate limit: 100 req / 15 min per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Strict limiter for auth endpoints: 20 req / 15 min
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth', authLimiter);

// Strict limiter for companion (LLM) endpoint: 30 req / 15 min
const companionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/student/companion', companionLimiter);

// Health check (before auth — no JWT needed)
app.get('/api/health', async (_req, res, next) => {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY },
      signal: AbortSignal.timeout(5000),
    });

    res.json({
      status: 'ok',
      supabase: response.ok ? 'reachable' : 'unreachable',
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRouter);
app.use('/api/student', studentRouter);
app.use('/api/instructor', instructorRouter);

app.use(errorHandler);

module.exports = app;
