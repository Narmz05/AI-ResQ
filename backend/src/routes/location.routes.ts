import { Router } from 'express';
import { updateLocation, getLocationHistory } from '../controllers/location.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/update', authMiddleware, updateLocation);
router.get('/history', authMiddleware, getLocationHistory);

export default router;
