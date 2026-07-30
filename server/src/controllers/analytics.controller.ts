import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service.js';
import { db } from '../database/db.js';

export class AnalyticsController {
  static getDashboardSummary(_req: Request, res: Response) {
    try {
      const summary = AnalyticsService.getSummary();
      return res.json({ summary });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static getNotifications(req: Request, res: Response) {
    try {
      const userId = req.query.userId ? String(req.query.userId) : undefined;
      const notifications = db.getNotifications(userId);
      return res.json({ notifications });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }

  static markNotificationsRead(req: Request, res: Response) {
    try {
      const userId = req.body.userId ? String(req.body.userId) : undefined;
      db.markNotificationsRead(userId);
      return res.json({ message: 'Notifications marked as read' });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  }
}
