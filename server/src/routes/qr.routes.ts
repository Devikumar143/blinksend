import { Router } from 'express';
import { QRController } from '../controllers/qr.controller.js';

const router = Router();

router.get('/generate', QRController.generateQR);

export default router;
