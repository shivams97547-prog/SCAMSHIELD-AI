import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

export const analyzeRateLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: 'Too many scan requests from this IP. Please wait a few minutes and try again.',
      code: 'RATE_LIMITED',
    });
  },
});
