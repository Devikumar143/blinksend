import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authMiddleware as any, adminMiddleware as any);

router.get('/users', AdminController.getUsers as any);
router.get('/overview', AdminController.getOverview as any);
router.delete('/files/:id', AdminController.adminDeleteFile as any);

export default router;
