// Vercel serverless entry point: every /api request is handled by the Express app.
import { env } from '../src/config/env.js';
import { prisma } from '../src/config/db.js';
import { createMailer } from '../src/services/mailer.js';
import { createApp } from '../src/app.js';

export default createApp(prisma, { mailer: createMailer(env.smtp, env.notifyEmail) });
