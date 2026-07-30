import { Request, Response } from 'express';
import { FileService } from '../services/file.service.js';
import { db } from '../database/db.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { LocalStorageDriver } from '../storage/LocalStorageDriver.js';
import { SecurityService } from '../services/security.service.js';

const storage = new LocalStorageDriver();

export class FileController {
  static async uploadFile(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { shareMode, expirationOption, password, accessCode } = req.body;
      const uploaderId = req.user?.id;

      const fileRecord = await FileService.createFileRecord({
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        buffer: req.file.buffer,
        uploaderId,
        shareMode,
        expirationOption,
        password,
        accessCode,
      });

      return res.status(201).json({
        message: 'File uploaded successfully',
        file: fileRecord,
        shareUrl: `/share/${fileRecord.shareId}`,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async getFileByShareId(req: Request, res: Response) {
    try {
      const { shareId } = req.params;
      const file = FileService.getFileByShareId(shareId);

      if (!file) {
        return res.status(404).json({ error: 'File not found or link has expired' });
      }

      // Hide sensitive password hash
      const { passwordHash, ...safeFile } = file;
      return res.json({
        file: safeFile,
        hasPassword: Boolean(passwordHash),
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async verifyPassword(req: Request, res: Response) {
    try {
      const { shareId } = req.params;
      const { password } = req.body;

      const file = db.getFileByShareId(shareId);
      if (!file || !file.passwordHash) {
        return res.status(400).json({ error: 'File does not require a password' });
      }

      const isValid = await SecurityService.verifyPassword(password || '', file.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Incorrect password' });
      }

      const accessJwt = SecurityService.generateToken({ shareId, verified: true }, '1h');
      return res.json({ message: 'Password verified', accessJwt });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async downloadFile(req: Request, res: Response) {
    try {
      const { shareId } = req.params;
      const file = FileService.getFileByShareId(shareId);

      if (!file) {
        return res.status(404).json({ error: 'File not found or link expired' });
      }

      // Stream file download
      const fileStream = await storage.getFileStream(file.storageKey);
      res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);

      FileService.incrementDownloadCount(file.id, file.size);

      return fileStream.pipe(res);
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async listUserFiles(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      const allFiles = db.getFiles();
      const userFiles = userId ? allFiles.filter((f) => f.uploaderId === userId) : allFiles;
      return res.json({ files: userFiles });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async updateFile(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const file = db.getFileById(id);

      if (!file) return res.status(404).json({ error: 'File not found' });

      const { originalName, isPinned, isFavorite, isArchived, shareMode, expirationOption } = req.body;

      if (originalName) file.originalName = originalName;
      if (typeof isPinned === 'boolean') file.isPinned = isPinned;
      if (typeof isFavorite === 'boolean') file.isFavorite = isFavorite;
      if (typeof isArchived === 'boolean') file.isArchived = isArchived;
      if (shareMode) file.shareMode = shareMode;
      if (expirationOption) file.expiresAt = FileService.computeExpiration(expirationOption);

      file.updatedAt = new Date().toISOString();
      db.saveFile(file);

      return res.json({ message: 'File updated successfully', file });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static async deleteFile(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await FileService.deleteFile(id);
      if (!deleted) return res.status(404).json({ error: 'File not found' });
      return res.json({ message: 'File deleted successfully' });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
