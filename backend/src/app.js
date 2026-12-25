import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { buildRoutes } from './routes/index.js';
import { uploadDir } from './controllers/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp(db, { mailer } = {}) {
  const app = express();
  app.set('trust proxy', 1); // behind Render/Vercel proxies, so rate limits see the real IP
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientOrigins }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/uploads', express.static(uploadDir, { maxAge: '7d', index: false }));
  app.get('/api/health', (_req, res) => res.json({ success: true, data: { status: 'ok' } }));
  app.use('/api', buildRoutes(db, mailer));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
