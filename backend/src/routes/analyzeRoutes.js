import { Router } from 'express';
import { analyzeRateLimiter } from '../middleware/rateLimiter.js';
import {
  createAnalyzeHandler,
  createGmailBatchHandler,
} from '../controllers/analyzeController.js';
import {
  validateEmailPayload,
  validateGmailBatchPayload,
  validateMessagePayload,
  validateOfferPayload,
  validateScreenshotPayload,
  validateUrlPayload,
} from '../validators/scanValidator.js';

export function createAnalyzeRouter({ analyzeFn } = {}) {
  const router = Router();

  router.use(analyzeRateLimiter);

  router.post('/message', createAnalyzeHandler('message', validateMessagePayload, analyzeFn));
  router.post('/url', createAnalyzeHandler('url', validateUrlPayload, analyzeFn));
  router.post('/email', createAnalyzeHandler('email', validateEmailPayload, analyzeFn));
  router.post('/offer', createAnalyzeHandler('offer', validateOfferPayload, analyzeFn));
  router.post(
    '/screenshot',
    createAnalyzeHandler('screenshot', validateScreenshotPayload, analyzeFn)
  );
  router.post(
    '/gmail-batch',
    createGmailBatchHandler(validateGmailBatchPayload, analyzeFn)
  );

  return router;
}

export default createAnalyzeRouter();
