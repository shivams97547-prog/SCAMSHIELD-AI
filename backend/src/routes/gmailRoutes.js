import { Router } from 'express';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';
import {
  createScanRecentGmailHandler,
  getGmailStatus,
} from '../controllers/gmailController.js';

export function createGmailRouter({ fetchImpl, analyzeFn } = {}) {
  const router = Router();

  router.get('/status', getGmailStatus);
  router.post(
    '/scan-recent',
    analyzeRateLimiter,
    createScanRecentGmailHandler({ fetchImpl, analyzeFn })
  );

  return router;
}

export default createGmailRouter();
