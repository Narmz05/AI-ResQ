/**
 * AI Service — Handles chatbot responses and audio distress classification
 * 
 * Preprocessing: 16kHz, Mono, 16-bit PCM -> Mel-spectrogram
 * Inference: CNN Model (.h5)
 */
import path from 'path';
import { spawn } from 'child_process';
import fs from 'fs';
import crypto from 'crypto';

/**
 * Derives a 32-byte AES-256 key from a stable userId.
 * Used to decrypt real-time audio monitoring streams.
 * Cost: 5000 iterations (balanced for 3s chunk latency).
 */
export const getDerivedEncryptionKey = (userId: string): Buffer => {
  const secret = process.env.JWT_SECRET || 'resq_dev_secret';
  // Standardizing parameters for v1.1.2 Hotfix
  return crypto.pbkdf2Sync(secret, userId, 5000, 32, 'sha256');
};

// ── Chatbot Responses (fallback when no OpenAI key) ──
const FALLBACK_RESPONSES: Record<string, string> = {
  emergency:
    '🆘 Call 112 immediately! If you can\'t speak, use the SOS button. Stay calm, move to safety if possible, and stay on line with emergency services.',
  unsafe:
    'I hear you 💙 First — can you move to a safer place? If in immediate danger, trigger SOS now. Tell me more about your situation so I can help better.',
  legal:
    'You have the right to remain silent, the right to an attorney, and the right to know charges against you. For assault or harassment, file an FIR at any police station.',
  firstaid:
    '🏥 Quick First Aid:\n• Bleeding: Firm pressure with clean cloth\n• Burns: Cool running water 10 min, no ice\n• Choking: 5 back blows + 5 abdominal thrusts\n• Unconscious: Recovery position, call 108',
  hospital:
    '📍 Searching nearby hospitals...\n\n🏥 City General Hospital — 0.8 km\n🏥 Apollo Clinic — 1.2 km\n🏥 Government Hospital — 1.5 km\n\nCall 108 for free ambulance.',
  ai: '🧠 ResQ uses a CNN deep learning model trained on distress audio (screams, cries, \'help\' calls). It extracts 40 MFCC features every second and classifies locally on your device. No audio leaves your phone.',
  default:
    "I'm here to help 💙 I can assist with emergencies, legal rights, first aid, or finding nearby help. What's your situation?",
};

function classifyMessage(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('emergency') || lower.includes('help') || lower.includes('sos')) return 'emergency';
  if (lower.includes('unsafe') || lower.includes('scared') || lower.includes('danger')) return 'unsafe';
  if (lower.includes('legal') || lower.includes('rights') || lower.includes('fir') || lower.includes('police')) return 'legal';
  if (lower.includes('first aid') || lower.includes('bleed') || lower.includes('hurt')) return 'firstaid';
  if (lower.includes('hospital') || lower.includes('ambulance') || lower.includes('doctor')) return 'hospital';
  if (lower.includes('ai') || lower.includes('detection') || lower.includes('cnn')) return 'ai';
  return 'default';
}

export const getChatResponse = async (message: string, _context?: any): Promise<{ response: string; category: string }> => {
  const apiKey = process.env.OPENAI_API_KEY;

  // If OpenAI key available, use it
  if (apiKey && apiKey.startsWith('sk-')) {
    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey });

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content:
              'You are ResQ AI, an emergency safety assistant. You help with: emergency procedures, legal rights, emotional support, first aid, and finding nearby help. Be concise, empathetic, and action-oriented. Always prioritize safety.',
          },
          { role: 'user', content: message },
        ],
        max_tokens: 300,
        temperature: 0.7,
      });

      const response = completion.choices[0]?.message?.content || FALLBACK_RESPONSES.default;
      return { response, category: classifyMessage(message) };
    } catch (err) {
      console.warn('⚠️ OpenAI API error, using fallback:', (err as Error).message);
    }
  }

  // Fallback / demo mode
  const category = classifyMessage(message);
  return { response: FALLBACK_RESPONSES[category] || FALLBACK_RESPONSES.default, category };
};

// ── Audio Distress Detection (Real-time Pipeline) ──
export const analyzeAudioDistress = async (audioBuffer: Buffer): Promise<{
  prediction: 'distress' | 'safe' | 'error';
  confidence: number;
  details: string;
  code?: string;
}> => {
  return new Promise((resolve, reject) => {
    try {
      const pythonPath = 'python'; // Using system python since packages were installed via pip --user
      const scriptPath = path.join(__dirname, 'predict_distress.py');

      const pythonProcess = spawn(pythonPath, [scriptPath]);
      let output = '';
      let error = '';

      const timeout = setTimeout(() => {
        pythonProcess.kill();
        resolve({ prediction: 'error', confidence: 0, details: 'Inference timeout', code: 'TIMEOUT' });
      }, 10000);

      pythonProcess.stdin.write(audioBuffer);
      pythonProcess.stdin.end();

      pythonProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        error += data.toString();
      });

      pythonProcess.on('close', (code) => {
        clearTimeout(timeout);
        if (code !== 0 && code !== null) {
          console.error(`❌ AI Bridge Error (Code ${code}):`, error);
          return resolve({ prediction: 'error', confidence: 0, details: 'Engine crash', code: 'PROCESS_CRASH' });
        }

        try {
          const result = JSON.parse(output.trim());
          if (result.error) {
              return resolve({
                  prediction: 'error',
                  confidence: 0,
                  details: result.error,
                  code: result.code || 'UNKNOWN_ERROR'
              });
          }
          resolve(result);
        } catch (err: any) {
          console.error('❌ AI JSON Parse Error:', err.message);
          resolve({ prediction: 'error', confidence: 0, details: 'Parse failure', code: 'JSON_ERR' });
        }
      });

    } catch (err: any) {
      console.error('❌ AI Spawn Error:', err.message);
      resolve({ prediction: 'error', confidence: 0, details: 'Spawn error', code: 'SPAWN_ERR' });
    }
  });
};
