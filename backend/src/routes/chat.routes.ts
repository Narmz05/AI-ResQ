import { Router } from 'express';
import { sendChatMessage, getChatHistory } from '../controllers/chat.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/message', authMiddleware, sendChatMessage);
router.get('/history', authMiddleware, getChatHistory);

export default router;
