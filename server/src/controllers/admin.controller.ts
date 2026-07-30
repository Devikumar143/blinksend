import { Request, Response } from 'express';
import { db } from '../database/db.js';
import { FileService } from '../services/file.service.js';

export class AdminController {
  static getUsers(_req: Request, res: Response) {
    const users = db.getUsers();
    return res.json({ users });
  }

  static getOverview(_req: Request, res: Response) {
    const users = db.getUsers();
    const files = db.getFiles();
    const scans = db.getScans();
    const notifications = db.getNotifications();

    const systemLogs = notifications.slice(0, 10).map((n, idx) => ({
      id: idx + 1,
      type: n.type,
      text: n.message,
      timestamp: n.createdAt,
    }));

    return res.json({
      metrics: {
        totalUsers: users.length,
        totalFiles: files.length,
        totalScans: scans.length,
        totalStorageBytes: files.reduce((acc, f) => acc + f.size, 0),
        bandwidthBytes: db.getBandwidth(),
      },
      systemLogs,
    });
  }

  static async adminDeleteFile(req: Request, res: Response) {
    const { id } = req.params;
    const deleted = await FileService.deleteFile(id);
    if (!deleted) return res.status(404).json({ error: 'File not found' });
    return res.json({ message: 'File permanently purged by Admin' });
  }
}
