import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { getConfig } from './env';
import { logger } from '../utils/logger';

let io: Server | null = null;
let connectionCount = 0;

export function getSocketStats() {
  return {
    initialized: io !== null,
    connections: connectionCount,
  };
}

export function initSocket(httpServer: HttpServer): Server {
  const { corsOrigins } = getConfig();
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error('Unauthorized'));
    try {
      const secret = getConfig().jwtSecret;
      if (!secret) return next(new Error('Server misconfigured'));
      const decoded = jwt.verify(token, secret) as { id: string };
      (socket as Socket & { userId?: string }).userId = decoded.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket & { userId?: string }) => {
    connectionCount += 1;
    const userId = socket.userId;
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info('socket_connected', { userId, connections: connectionCount });
    }
    socket.on('disconnect', () => {
      connectionCount = Math.max(0, connectionCount - 1);
      logger.debug('socket_disconnected', { userId, connections: connectionCount });
    });
  });

  return io;
}

export function getIO(): Server | null {
  return io;
}
