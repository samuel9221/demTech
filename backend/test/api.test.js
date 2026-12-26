// Smoke tests using an in-memory fake database, so no PostgreSQL is needed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.CLOUDINARY_URL = 'cloudinary://123456:topsecret@democloud';

function model() {
  const rows = [];
  const miss = () => Object.assign(new Error('missing'), { code: 'P2025' });
  return {
    rows,
    findMany: async () => [...rows],
    findUnique: async ({ where }) => { const [k, v] = Object.entries(where)[0]; return rows.find((r) => r[k] === v) ?? null; },
    create: async ({ data }) => {
      if (data.slug && rows.some((r) => r.slug === data.slug)) throw Object.assign(new Error('dup'), { code: 'P2002' });
      const r = { id: crypto.randomUUID(), createdAt: new Date(), status: 'NEW', ...data }; rows.push(r); return r;
    },
    update: async ({ where, data }) => { const r = rows.find((x) => x.id === where.id); if (!r) throw miss(); Object.assign(r, data); return r; },
    count: async ({ where } = {}) => (where ? rows.filter((r) => Object.entries(where).every(([k, v]) => r[k] === v)).length : rows.length),
    upsert: async ({ where, update, create }) => { const [k, v] = Object.entries(where)[0]; const r = rows.find((x) => x[k] === v); if (r) return Object.assign(r, update); const n = { ...create }; rows.push(n); return n; },
    delete: async ({ where }) => { const i = rows.findIndex((x) => x.id === where.id); if (i < 0) throw miss(); rows.splice(i, 1); },
  };
}

const db = { user: model(), service: model(), product: model(), portfolioProject: model(), teamMember: model(), contactMessage: model(), siteSetting: model() };
let server, base, sent = [];

before(async () => {
  const { createApp } = await import('../src/app.js');
  db.user.rows.push({ id: 'u1', name: 'Admin', email: 'admin@test.com', role: 'ADMIN', passwordHash: await bcrypt.hash('correct-horse-1', 4) });
  const app = createApp(db, { mailer: { sendContactNotification: async (m) => { sent.push(m); } } });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const call = (path, opts = {}) => fetch(base + path, {
  ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  body: opts.body ? JSON.stringify(opts.body) : undefined,
});
let token;

test('health check', async () => {
  const res = await call('/api/health');
  assert.equal(res.status, 200);
});

test('contact form validates input', async () => {
  const res = await call('/api/contact', { method: 'POST', body: { name: 'A', email: 'bad', subject: 'x', message: 'short' } });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.ok(body.fields.email && body.fields.message);
});

test('contact form saves and emails a valid message', async () => {
  const res = await call('/api/contact', { method: 'POST', body: {
    name: 'Grace Nakato', email: 'Grace@Example.com', subject: 'School LMS demo', message: 'We would like a GoodSchool demo.', type: 'demo_request',
  } });
  assert.equal(res.status, 201);
  assert.equal(db.contactMessage.rows.length, 1);
  assert.equal(db.contactMessage.rows[0].email, 'grace@example.com');
  assert.equal(db.contactMessage.rows[0].type, 'DEMO_REQUEST');
  assert.equal(sent.length, 1);
});

test('honeypot submissions are dropped silently', async () => {
  const before = db.contactMessage.rows.length;
  const res = await call('/api/contact', { method: 'POST', body: {
    name: 'Bot Bot', email: 'bot@example.com', subject: 'Buy now', message: 'spam spam spam spam', website: 'http://spam.example',
  } });
  assert.equal(res.status, 201);
  assert.equal(db.contactMessage.rows.length, before);
});

test('admin routes require a token', async () => {
  assert.equal((await call('/api/admin/services')).status, 401);
  assert.equal((await call('/api/admin/contact', { headers: { Authorization: 'Bearer nope' } })).status, 401);
});

test('login rejects a wrong password and accepts the right one', async () => {
  const bad = await call('/api/auth/login', { method: 'POST', body: { email: 'admin@test.com', password: 'wrong' } });
  assert.equal(bad.status, 401);
  const good = await call('/api/auth/login', { method: 'POST', body: { email: 'admin@test.com', password: 'correct-horse-1' } });
  assert.equal(good.status, 200);
  token = (await good.json()).data.token;
  assert.ok(token);
});

test('admin can create a service, which appears publicly with a generated slug', async () => {
  const auth = { Authorization: `Bearer ${token}` };
  const res = await call('/api/admin/services', { method: 'POST', headers: auth, body: { title: 'Help desk', summary: 'IT support', description: 'Fast support' } });
  assert.equal(res.status, 201);
  const pub = await (await call('/api/services/help-desk')).json();
  assert.equal(pub.data.title, 'Help desk');
  const dup = await call('/api/admin/services', { method: 'POST', headers: auth, body: { title: 'Help desk', summary: 'x', description: 'y' } });
  assert.equal(dup.status, 409);
});

test('product status is exposed as live, beta or soon', async () => {
  const auth = { Authorization: `Bearer ${token}` };
  const res = await call('/api/admin/products', { method: 'POST', headers: auth, body: { name: 'E-Vote', tagline: 'Voting', description: 'd', status: 'soon' } });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).data.status, 'soon');
  assert.equal(db.product.rows[0].status, 'COMING_SOON');
});

test('unknown routes return 404 JSON', async () => {
  const res = await call('/api/nothing');
  assert.equal(res.status, 404);
  assert.equal((await res.json()).success, false);
});

test('settings: public null until saved, admin can save, public then sees it', async () => {
  const auth = { Authorization: `Bearer ${token}` };
  assert.equal((await (await call('/api/settings')).json()).data, null);
  const bad = await call('/api/admin/settings', { method: 'PUT', headers: auth, body: { tagline: 'x', contact: { phone: '1' }, social: [{ label: 'FB', href: 'javascript:alert(1)' }] } });
  assert.equal(bad.status, 400);
  const ok = await call('/api/admin/settings', { method: 'PUT', headers: auth, body: { tagline: 'Hello', contact: { phone: '+256 700 000 000', email: 'a@b.co' }, social: [{ label: 'X', href: 'https://x.com/dementa' }] } });
  assert.equal(ok.status, 200);
  const pub = (await (await call('/api/settings')).json()).data;
  assert.equal(pub.tagline, 'Hello');
  assert.equal(pub.contact.phone, '+256 700 000 000');
});

test('products keep structured features and screens', async () => {
  const auth = { Authorization: `Bearer ${token}` };
  const res = await call('/api/admin/products', { method: 'POST', headers: auth, body: {
    name: 'GoodSchool', tagline: 't', description: 'One.\n\nTwo.', status: 'live', linkUrl: 'https://goodschool.dementa.space/auth',
    features: [{ title: 'Marks entry', text: 'Teachers enter marks.' }], screens: [{ src: '/images/x.webp', alt: 'a', caption: 'c' }],
  } });
  assert.equal(res.status, 201);
  const pub = (await (await call('/api/products/goodschool')).json()).data;
  assert.equal(pub.features[0].title, 'Marks entry');
  assert.equal(pub.screens.length, 1);
  assert.equal(pub.status, 'live');
});

test('stats endpoint counts content and unread messages', async () => {
  const stats = (await (await call('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } })).json()).data;
  assert.equal(stats.newMessages, 1);
  assert.ok(stats.services >= 1 && stats.products >= 1);
});

test('public content is cacheable, admin responses are not', async () => {
  assert.match((await call('/api/services')).headers.get('cache-control'), /max-age=30/);
  assert.equal((await call('/api/admin/services', { headers: { Authorization: `Bearer ${token}` } })).headers.get('cache-control'), null);
});

test('image upload goes to Cloudinary with a valid signature and returns an optimised link', async () => {
  const realFetch = globalThis.fetch;
  let seen;
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith('https://api.cloudinary.com/')) {
      seen = { url: String(url), form: opts.body };
      return new Response(JSON.stringify({ secure_url: 'https://res.cloudinary.com/democloud/image/upload/v1/dementa/pic.png' }), { status: 200 });
    }
    return realFetch(url, opts);
  };
  try {
    const form = new FormData();
    form.append('image', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'pic.png');
    const res = await fetch(base + '/api/admin/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.data.url, 'https://res.cloudinary.com/democloud/image/upload/f_auto,q_auto/v1/dementa/pic.png');
    assert.equal(seen.url, 'https://api.cloudinary.com/v1_1/democloud/image/upload');
    const ts = seen.form.get('timestamp');
    const expected = crypto.createHash('sha1').update(`folder=dementa&timestamp=${ts}topsecret`).digest('hex');
    assert.equal(seen.form.get('signature'), expected);
    assert.equal(seen.form.get('api_key'), '123456');
  } finally { globalThis.fetch = realFetch; }
});

test('upload rejects non-images', async () => {
  const form = new FormData();
  form.append('image', new Blob(['hello'], { type: 'text/plain' }), 'x.txt');
  const res = await fetch(base + '/api/admin/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
  assert.equal(res.status, 400);
});
