import { Response } from 'express';
import crypto from 'crypto';
import { AuthRequest } from '../middleware/auth.middleware';
import { Incident } from '../models/Incident';
import { analyzeAudioDistress, getDerivedEncryptionKey } from '../services/ai.service';

export const detectDistress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // 1. Extract inputs
    const { location, audioData } = req.body;
    const audioFile = req.file;
    const userId = req.userId!;

    // 2. Obtain Session Key
    const key = getDerivedEncryptionKey(userId);
    const IV = Buffer.from('338a5fd4bf49430f338a5fd4bf49430f', 'hex'); // 16 bytes, matches mobile AES_IV

    // 3. Decrypt Payload
    let audioBuffer: Buffer;
    try {
      const encryptedData = audioData || (audioFile ? audioFile.buffer.toString('utf8') : null);
      if (!encryptedData) throw new Error('EMPTY_PAYLOAD');

      const decipher = crypto.createDecipheriv('aes-256-cbc', key, IV);
      let decrypted = decipher.update(encryptedData, 'hex', 'base64');
      decrypted += decipher.final('base64');
      audioBuffer = Buffer.from(decrypted, 'base64');
    } catch (err: any) {
      console.error('❌ AI Decryption Failed:', err.message);
      res.status(400).json({ 
        prediction: 'error', 
        details: 'Decryption failed: Secure channel mismatch.',
        code: 'DECRYPTION_FAILED' 
      });
      return;
    }

    // 4. Analyze
    const result = await analyzeAudioDistress(audioBuffer);

    // 5. Store Incident
    const incident = await Incident.create({
      userId: userId,
      type: result.prediction,
      confidence: result.confidence,
      location: location ? (typeof location === 'string' ? JSON.parse(location) : location) : undefined,
    });

    // 6. Alert Logic
    if (result.prediction === 'distress' && result.confidence >= 0.1) {
      try {
        const { getIO } = await import('../config/socket');
        const io = getIO();
        io.to(`user:${userId}`).emit('ai:distress', {
          incidentId: incident.id,
          confidence: result.confidence,
          code: result.code
        });
      } catch (e) { /* non-blocking */ }
    }

    res.json({
      prediction: result.prediction,
      confidence: result.confidence,
      details: result.details,
      code: result.code,
      incidentId: incident.id,
    });
  } catch (error: any) {
    console.error('❌ AI Controller Error:', error.message);
    res.status(500).json({ prediction: 'error', details: 'Internal system error', code: 'INTERNAL_ERROR' });
  }
};

export const getDetectionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const incidents = await Incident.findByUserId(req.userId!, 50);
    res.json({ incidents });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch detection history' });
  }
};
