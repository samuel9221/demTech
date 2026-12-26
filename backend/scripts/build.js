// Vercel build step: generate the database client, apply migrations, optionally seed once.
import { execSync } from 'node:child_process';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const missing = ['DATABASE_URL', 'DIRECT_URL', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`\nMissing environment variables: ${missing.join(', ')}.\nAdd them in Vercel > Project > Settings > Environment Variables, then redeploy.\n`);
  process.exit(1);
}
run('npx prisma generate');
run('npx prisma migrate deploy');
if (process.env.RUN_SEED === '1') {
  console.log('RUN_SEED=1: loading starter content and the admin account (existing rows are kept).');
  run('node prisma/seed.js');
}
