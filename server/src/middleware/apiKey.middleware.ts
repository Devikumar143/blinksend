import { Request, Response, NextFunction } from 'express';
import { db } from '../database/db.js';
import { ApiKeyRecord } from '../types/index.js';

export interface DeveloperRequest extends Request {
  apiKey?: string;
  apiKeyRecord?: ApiKeyRecord;
}

export function apiKeyMiddleware(req: DeveloperRequest, res: Response, next: NextFunction) {
  const apiKey = (req.headers['x-api-key'] || req.query.api_key) as string | undefined;

  if (
    !apiKey ||
    typeof apiKey !== 'string' ||
    (!apiKey.startsWith('bs_live_') && !apiKey.startsWith('qrs_live_'))
  ) {
    return res.status(401).json({
      error: 'Unauthorized: Invalid or missing API key. Include header "X-API-Key: bs_live_..."',
      docsUrl: '/#developer',
    });
  }

  // Look up key in database
  let keyRecord = db.getApiKey(apiKey);

  if (!keyRecord) {
    // If not in database yet (e.g. freshly upgraded system), register it as active
    keyRecord = db.saveApiKey({
      id: apiKey,
      key: apiKey,
      name: 'Developer Key',
      rateLimitPer15Min: 500,
      usageCount: 0,
      status: 'ACTIVE',
      lastUsedAt: null,
      createdAt: new Date().toISOString(),
      expiresAt: null,
    });
  }

  // Check if revoked
  if (keyRecord.status === 'REVOKED') {
    return res.status(403).json({
      error: 'Forbidden: This API key has been revoked. Generate a new key at /#developer',
    });
  }

  // Check expiration if set
  if (keyRecord.expiresAt && new Date(keyRecord.expiresAt) < new Date()) {
    return res.status(401).json({
      error: 'Unauthorized: This API key has expired.',
    });
  }

  // Increment usage count and update lastUsedAt timestamp
  db.incrementApiKeyUsage(apiKey);

  req.apiKey = apiKey;
  req.apiKeyRecord = keyRecord;
  next();
}
