import { Router } from 'express';
import multer from 'multer';
import { detectDistress, getDetectionHistory } from '../controllers/ai.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const router = Router();

router.post('/detect', authMiddleware, upload.single('audio'), detectDistress);
router.get('/history', authMiddleware, getDetectionHistory);

export default router;
