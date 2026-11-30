import { Router } from 'express';
import { V1Controller } from '../controllers/v1.controller.js';
import { apiKeyMiddleware } from '../middleware/apiKey.middleware.js';
import { upload } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public endpoint to generate an API key
router.post('/keys/generate', V1Controller.generateApiKey);

// Key Status and Revocation Endpoints
router.get('/keys/me', apiKeyMiddleware as any, V1Controller.getKeyDetails as any);
router.post('/keys/revoke', apiKeyMiddleware as any, V1Controller.revokeKey as any);

// Developer API Endpoints (Requires X-API-Key Header)
router.post(
  '/files/upload',
  apiKeyMiddleware as any,
  uploadLimiter,
  upload.single('file'),
  V1Controller.uploadFile as any
);

router.get('/files/:shareId', apiKeyMiddleware as any, V1Controller.getFileDetails as any);
router.get('/qr/generate', V1Controller.generateQR as any);
router.get('/telemetry/:shareId', apiKeyMiddleware as any, V1Controller.getTelemetry as any);

export default router;
