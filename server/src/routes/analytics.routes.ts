import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller.js';

const router = Router();

router.get('/summary', AnalyticsController.getDashboardSummary);
router.get('/notifications', AnalyticsController.getNotifications);
router.post('/notifications/read', AnalyticsController.markNotificationsRead);

export default router;
