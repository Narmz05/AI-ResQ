import { Router } from 'express';
import { triggerSOS, cancelSOS, getSOSHistory } from '../controllers/sos.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/trigger', authMiddleware, triggerSOS);
router.post('/cancel', authMiddleware, cancelSOS);
router.get('/history', authMiddleware, getSOSHistory);

export default router;
