import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { FileService } from '../services/file.service.js';
import { QRService } from '../services/qr.service.js';
import { db } from '../database/db.js';
import { getLocalIp } from '../app.js';
import { SecurityService } from '../services/security.service.js';

export class V1Controller {
  // Generate a new Developer API Key
  static generateApiKey(_req: Request, res: Response) {
    const apiKey = `qrs_live_${uuidv4().replace(/-/g, '')}`;
    return res.status(201).json({
      message: 'Developer API Key generated successfully',
      apiKey,
      rateLimit: '500 requests / 15 min',
      documentation: '/#developer',
    });
  }

  // Programmatic File Upload Endpoint
  static async uploadFile(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file provided in form-data "file" field' });
      }

      const { shareMode, expirationOption, password } = req.body;

      const fileRecord = await FileService.createFileRecord({
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        buffer: req.file.buffer,
        shareMode,
        expirationOption,
        password,
      });

      const hostIp = getLocalIp();
      const host = req.headers.host || `${hostIp}:5000`;
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';

      const shareUrl = `${protocol}://${host}/share/${fileRecord.shareId}`;
      const downloadUrl = `${protocol}://${host}/api/files/download/${fileRecord.shareId}`;
      const qrCodeUrl = `${protocol}://${host}/api/v1/qr/generate?shareId=${fileRecord.shareId}`;

      return res.status(201).json({
        success: true,
        data: {
          fileId: fileRecord.id,
          shareId: fileRecord.shareId,
          originalName: fileRecord.originalName,
          mimeType: fileRecord.mimeType,
          sizeBytes: fileRecord.size,
          shareMode: fileRecord.shareMode,
          expiresAt: fileRecord.expiresAt,
          shareUrl,
          downloadUrl,
          qrCodeUrl,
          createdAt: fileRecord.createdAt,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  // Retrieve File Metadata & Telemetry Count
  static getFileDetails(req: Request, res: Response) {
    try {
      const { shareId } = req.params;
      const file = FileService.getFileByShareId(shareId);

      if (!file) {
        return res.status(404).json({ error: 'File not found or expired' });
      }

      const hostIp = getLocalIp();
      const host = req.headers.host || `${hostIp}:5000`;
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';

      return res.json({
        success: true,
        data: {
          fileId: file.id,
          shareId: file.shareId,
          originalName: file.originalName,
          mimeType: file.mimeType,
          sizeBytes: file.size,
          shareMode: file.shareMode,
          downloadsCount: file.downloadsCount,
          scansCount: file.scansCount,
          expiresAt: file.expiresAt,
          shareUrl: `${protocol}://${host}/share/${file.shareId}`,
          downloadUrl: `${protocol}://${host}/api/files/download/${file.shareId}`,
          createdAt: file.createdAt,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  // Generate Programmatic QR Code (PNG / SVG / Base64)
  static async generateQR(req: Request, res: Response) {
    try {
      const { shareId, text, darkColor, lightColor, format } = req.query;

      const hostIp = getLocalIp();
      const host = req.headers.host || `${hostIp}:5000`;
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';

      const targetUrl = text
        ? String(text)
        : shareId
        ? `${protocol}://${host}/share/${shareId}`
        : `${protocol}://${host}`;

      const options = {
        darkColor: darkColor ? String(darkColor) : '#09090b',
        lightColor: lightColor ? String(lightColor) : '#ffffff',
      };

      if (format === 'svg') {
        const svg = await QRService.generateSVG(targetUrl, options);
        res.setHeader('Content-Type', 'image/svg+xml');
        return res.send(svg);
      }

      const dataUrl = await QRService.generateDataURL(targetUrl, options);

      if (format === 'dataurl') {
        return res.json({ success: true, targetUrl, dataUrl });
      }

      // Default: Return raw PNG buffer stream
      const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
      const imgBuffer = Buffer.from(base64Data, 'base64');

      res.setHeader('Content-Type', 'image/png');
      return res.send(imgBuffer);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  // Programmatic Telemetry & Scan Records
  static getTelemetry(req: Request, res: Response) {
    try {
      const { shareId } = req.params;
      const scans = db.getScansByShareId(shareId);
      return res.json({
        success: true,
        shareId,
        totalScans: scans.length,
        scans,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
