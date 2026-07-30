import { Router } from 'express';
import { FileController } from '../controllers/file.controller.js';
import { upload } from '../middleware/upload.js';
import { optionalAuthMiddleware, authMiddleware } from '../middleware/auth.middleware.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/upload', uploadLimiter, optionalAuthMiddleware as any, upload.single('file'), FileController.uploadFile as any);
router.get('/share/:shareId', FileController.getFileByShareId);
router.post('/share/:shareId/verify-password', FileController.verifyPassword);
router.get('/download/:shareId', FileController.downloadFile);

// User File Management
router.get('/my-files', optionalAuthMiddleware as any, FileController.listUserFiles as any);
router.patch('/:id', authMiddleware as any, FileController.updateFile as any);
router.delete('/:id', authMiddleware as any, FileController.deleteFile as any);

export default router;
