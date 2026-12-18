import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { env } from './config/env.js';
import { Conversation } from './models/Conversation.js';
import { User, type IUser } from './models/User.js';
import { verifyAuthToken } from './utils/tokenUtils.js';

interface AuthenticatedSocket extends Socket {
  user?: IUser;
}

let ioInstance: SocketIOServer | null = null;
const onlineSocketCounts = new Map<string, number>();

function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

export function isUserOnline(userId: string): boolean {
  return (onlineSocketCounts.get(userId) ?? 0) > 0;
}

export function getOnlineUserIds(): string[] {
  return Array.from(onlineSocketCounts.keys());
}

export function getSocketServer(): SocketIOServer | null {
  return ioInstance;
}

export function emitToUser(userId: string, event: string, payload: unknown): void {
  ioInstance?.to(`user:${userId}`).emit(event, payload);
}

export function emitToConversation(
  conversationId: string,
  event: string,
  payload: unknown
): void {
  ioInstance?.to(`conversation:${conversationId}`).emit(event, payload);
}

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  if (ioInstance) {
    return ioInstance;
  }

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.corsOriginsList,
      credentials: true,
    },
    pingTimeout: 20000,
  });

  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const cookies = parseCookieHeader(socket.handshake.headers.cookie);
      const token =
        cookies[env.COOKIE_NAME] ||
        (typeof socket.handshake.auth?.token === 'string'
          ? socket.handshake.auth.token
          : '');

      if (!token) {
        next(new Error('UNAUTHORIZED'));
        return;
      }

      const decoded = verifyAuthToken(token);
      const user = await User.findById(decoded.sub);
      if (!user || !user.isActive) {
        next(new Error('UNAUTHORIZED'));
        return;
      }

      socket.user = user;
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.user!._id.toString();
    socket.join(`user:${userId}`);

    const prevCount = onlineSocketCounts.get(userId) ?? 0;
    onlineSocketCounts.set(userId, prevCount + 1);
    if (prevCount === 0) {
      io.emit('presence:update', { userId, online: true });
    }

    socket.on('conversation:join', async (conversationId: string) => {
      if (typeof conversationId !== 'string') return;
      try {
        const isMember = await Conversation.exists({
          _id: conversationId,
          participants: socket.user!._id,
        });
        if (isMember) {
          socket.join(`conversation:${conversationId}`);
        }
      } catch {
        // Ignore invalid ids
      }
    });

    socket.on('conversation:leave', (conversationId: string) => {
      if (typeof conversationId === 'string') {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    socket.on('disconnect', () => {
      const count = onlineSocketCounts.get(userId) ?? 1;
      if (count <= 1) {
        onlineSocketCounts.delete(userId);
        io.emit('presence:update', { userId, online: false });
      } else {
        onlineSocketCounts.set(userId, count - 1);
      }
    });
  });

  ioInstance = io;
  return io;
}
