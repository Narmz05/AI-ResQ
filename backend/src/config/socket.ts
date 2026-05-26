import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';

let io: Server;

export const initSocket = (server: HTTPServer): Server => {
  io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Join user room for targeted events
    socket.on('join', (userId: string) => {
      socket.join(`user:${userId}`);
      console.log(`👤 User ${userId} joined room`);
    });

    // SOS events
    socket.on('sos:trigger', (data) => {
      console.log('🆘 SOS triggered via socket:', data);
      io.emit('sos:alert', data);
    });

    socket.on('sos:cancel', (data) => {
      console.log('❌ SOS cancelled:', data);
      io.emit('sos:cancelled', data);
    });

    // Location tracking
    socket.on('location:update', (data) => {
      socket.to(`user:${data.userId}`).emit('location:updated', data);
    });

    // Chat
    socket.on('chat:message', (data) => {
      socket.emit('chat:typing', { isTyping: true });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};
