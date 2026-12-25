import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { createMailer } from './services/mailer.js';
import { createApp } from './app.js';

const mailer = createMailer(env.smtp, env.notifyEmail);
if (!mailer.enabled) console.warn('Email notifications are off (set SMTP_* and NOTIFY_EMAIL to turn them on)');

const app = createApp(prisma, { mailer });
const server = app.listen(env.port, () => console.log(`DeMenta API listening on port ${env.port}`));

const shutdown = async () => { server.close(); await prisma.$disconnect(); process.exit(0); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
