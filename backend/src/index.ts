import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import http from 'http';
import crypto from 'crypto';
import { connectDB, pool } from './config/database';
import { initSocket } from './config/socket';
import { errorMiddleware } from './middleware/error.middleware';

// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import sosRoutes from './routes/sos.routes';
import locationRoutes from './routes/location.routes';
import contactsRoutes from './routes/contacts.routes';
import chatRoutes from './routes/chat.routes';
import aiRoutes from './routes/ai.routes';

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
  next();
});

// Init Socket.io
const io = initSocket(server);
app.set('io', io);

// 🔥 TEST DB ROUTE (VERY IMPORTANT)
app.get('/api/test', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'success',
      db: 'connected',
      time: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/contacts', contactsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/ai', aiRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'ResQ API',
    version: '1.0.0',
  });
});

app.get('/', (_req, res) => {
  res.send('<h1>ResQ Backend is Running</h1><p>Visit <a href="/health">/health</a> or <a href="/api/test">/api/test</a></p>');
});

// 🚀 PUBLIC PREDICT ROUTE (For resq.html demo)
import { analyzeAudioDistress } from './services/ai.service';
import multer from 'multer';
const upload = multer({ storage: multer.memoryStorage() });

app.post('/predict', upload.single('audio'), async (req: any, res) => {
  try {
    const encryptedData = req.body.audioData || (req.file ? req.file.buffer.toString() : null);
    if (!encryptedData) return res.status(400).json({ error: 'No audio data received' });

    // Decryption Keys (Match mobile/src/services/AudioDetectionService.ts)
    const AES_KEY = '714d6232-4d42-4b42-a307-734f2a1e4bea'.substring(0, 32); 
    const AES_IV = '338a5fd4-bf49-430f';

    let audioBuffer: Buffer;
    try {
      const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(AES_KEY), Buffer.from(AES_IV));
      let decrypted = decipher.update(encryptedData, 'hex', 'base64');
      decrypted += decipher.final('base64');
      audioBuffer = Buffer.from(decrypted, 'base64');
    } catch (decErr: any) {
      console.error('❌ Decryption Failed:', decErr.message);
      // Fallback: If not encrypted, try raw buffer (for resq.html demo)
      audioBuffer = req.file ? req.file.buffer : Buffer.from(encryptedData, 'base64');
    }

    const result = await analyzeAudioDistress(audioBuffer);
    res.json(result);
  } catch (err: any) {
    console.error('❌ Public Predict Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found. This backend is running on port 5000. Use /health or /api/test to verify.',
  });
});

// Error middleware
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB(); // 🔥 PostgreSQL connection

    server.listen(PORT, () => {
      console.log(`\n🚀 ResQ Backend running on port ${PORT}`);
      console.log(`📡 Socket.io ready`);
      console.log(`🔗 http://localhost:${PORT}/health`);
      console.log(`🧪 http://localhost:${PORT}/api/test\n`);
    });
  } catch (error) {
    console.error('❌ Server startup error:', error);
    process.exit(1);
  }
};

start();

export { app, server, io };