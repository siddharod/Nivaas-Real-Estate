import http from 'node:http';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { initSocketServer } from './socket.js';

async function bootstrap() {
  try {
    await connectDatabase();
    console.info('[Nivaas] Connected to MongoDB');

    const app = createApp();
    const httpServer = http.createServer(app);
    initSocketServer(httpServer);

    httpServer.listen(env.PORT, () => {
      console.info(`[Nivaas] API + Socket.IO server listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('[Nivaas] Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
