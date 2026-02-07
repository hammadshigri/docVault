import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { redisService } from './redis.service';
import { logger } from '../utils/logger';
import { JwtPayload } from '../types';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

class SocketService {
  private io: Server | null = null;

  initialize(httpServer: HttpServer): Server {
    this.io = new Server(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    this.io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
          return next(new Error('Authentication required'));
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
          return next(new Error('Server configuration error'));
        }

        const decoded = jwt.verify(token, secret) as JwtPayload;
        socket.userId = decoded.userId;
        socket.userEmail = decoded.email;

        next();
      } catch (error) {
        logger.error('Socket authentication failed', { error: (error as Error).message });
        next(new Error('Invalid token'));
      }
    });

    this.io.on('connection', async (socket: AuthenticatedSocket) => {
      const userId = socket.userId!;
      
      logger.info('Socket connected', { userId, socketId: socket.id });

      socket.join(`user:${userId}`);

      await redisService.setUserOnline(userId, socket.id);

      this.io?.emit('user:online', { userId });

      socket.on('disconnect', async (reason) => {
        logger.info('Socket disconnected', { userId, socketId: socket.id, reason });

        await redisService.setUserOffline(userId);

        this.io?.emit('user:offline', { userId });
      });

      socket.on('error', (error) => {
        logger.error('Socket error', { userId, error: error.message });
      });

      socket.on('ping', () => {
        socket.emit('pong');
      });
    });

    logger.info('Socket.io server initialized');
    return this.io;
  }

  getIO(): Server | null {
    return this.io;
  }

  emitToUser(userId: string, event: string, data: unknown): void {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }

  emitToAll(event: string, data: unknown): void {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  async getOnlineUsersCount(): Promise<number> {
    const onlineUsers = await redisService.getOnlineUsers();
    return Object.keys(onlineUsers).length;
  }
}

export const socketService = new SocketService();
