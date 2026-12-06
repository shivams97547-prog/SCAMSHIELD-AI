import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import { isGeminiConfigured } from './services/geminiService.js';
import { createAnalyzeRouter } from './routes/analyzeRoutes.js';
import { createGmailRouter } from './routes/gmailRoutes.js';

export function createApp({ analyzeFn, gmailFetchImpl } = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins,
      methods: ['GET', 'POST'],
    })
  );
  const jsonSmall = express.json({ limit: '64kb' });
  const jsonScreenshot = express.json({ limit: '6mb' });

  app.use((req, res, next) => {
    if (req.path === '/api/analyze/screenshot') {
      return jsonScreenshot(req, res, next);
    }
    return jsonSmall(req, res, next);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'scamshield-ai-backend',
      phase: 2,
      aiConfigured: isGeminiConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/analyze', createAnalyzeRouter({ analyzeFn }));
  app.use('/api/gmail', createGmailRouter({ fetchImpl: gmailFetchImpl, analyzeFn }));

  app.use((err, _req, res, next) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      return res.status(413).json({
        error: 'Submitted payload is too large. Screenshots are limited to 4 MB.',
        code: 'PAYLOAD_TOO_LARGE',
      });
    }
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        error: 'Malformed JSON request body.',
        code: 'INVALID_JSON',
      });
    }
    return next(err);
  });

  app.use((req, res) => {
    res.status(404).json({
      error: 'Endpoint not found',
      path: req.originalUrl,
    });
  });

  return app;
}

export default createApp();
