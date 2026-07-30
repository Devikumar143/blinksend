import { Request, Response } from 'express';
import { QRService } from '../services/qr.service.js';
import { ENV } from '../config/env.js';

export class QRController {
  static async generateQR(req: Request, res: Response) {
    try {
      const { text, shareId, darkColor, lightColor, margin, format } = req.query;

      const targetUrl = text
        ? String(text)
        : shareId
        ? `${ENV.CLIENT_URL}/share/${shareId}`
        : `${ENV.CLIENT_URL}`;

      const options = {
        darkColor: darkColor ? String(darkColor) : '#000000',
        lightColor: lightColor ? String(lightColor) : '#ffffff',
        margin: margin ? Number(margin) : 2,
      };

      if (format === 'svg') {
        const svg = await QRService.generateSVG(targetUrl, options);
        res.setHeader('Content-Type', 'image/svg+xml');
        return res.send(svg);
      }

      const dataUrl = await QRService.generateDataURL(targetUrl, options);
      return res.json({ dataUrl, targetUrl });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
