// Seeds the single admin account and the starter content. Safe to run more than once:
// existing rows are never overwritten, so edits made in the admin are kept.
// Items marked PLACEHOLDER should be replaced from the admin dashboard.
import 'dotenv/config';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const data = JSON.parse(fs.readFileSync(new URL('./seed-data.json', import.meta.url), 'utf8'));
const STATUS = { live: 'LIVE', beta: 'BETA', soon: 'COMING_SOON' };

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 10) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters in backend/.env');
  }
  await prisma.user.upsert({
    where: { email }, update: {},
    create: { name: 'Admin', email, passwordHash: await bcrypt.hash(password, 12), role: 'ADMIN' },
  });

  for (const s of data.services) await prisma.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
  for (const p of data.products) {
    await prisma.product.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, status: STATUS[p.status] } });
  }
  for (const p of data.projects) await prisma.portfolioProject.upsert({ where: { slug: p.slug }, update: {}, create: p });
  if ((await prisma.teamMember.count()) === 0) await prisma.teamMember.createMany({ data: data.team });
  await prisma.siteSetting.upsert({ where: { key: 'site' }, update: {}, create: { key: 'site', value: data.settings } });
  console.log('Seed complete');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
