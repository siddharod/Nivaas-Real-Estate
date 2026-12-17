import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  try {
    await connectDatabase();
    console.info('[Nivaas] Connected to MongoDB');

    const app = createApp();
    app.listen(env.PORT, () => {
      console.info(`[Nivaas] API server listening on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('[Nivaas] Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
