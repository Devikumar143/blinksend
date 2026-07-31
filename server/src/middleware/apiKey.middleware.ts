import { Request, Response, NextFunction } from 'express';

export interface DeveloperRequest extends Request {
  apiKey?: string;
}

export function apiKeyMiddleware(req: DeveloperRequest, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;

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

  req.apiKey = apiKey;
  next();
}
