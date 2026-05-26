import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { Message } from '../models/Message';
import { getChatResponse } from '../services/ai.service';

export const sendChatMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { message } = req.body;

    if (!message) {
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    // Get AI response
    const { response, category } = await getChatResponse(message);

    // Save to DB
    const chatMessage = await Message.create({
      userId: req.userId!,
      message,
      response,
      category,
    });

    res.json({
      response,
      category,
      timestamp: chatMessage.timestamp,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process message' });
  }
};

export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const messages = await Message.findByUserId(req.userId!, 100);
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};
