import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../utils/asyncHandler.js';
import { makeCrud } from '../utils/crud.js';
import { serviceSchema, productSchema, portfolioSchema, teamSchema } from '../utils/schemas.js';
import { authController } from '../controllers/auth.js';
import { contactController } from '../controllers/contact.js';
import { siteController } from '../controllers/site.js';
import { uploadImage, uploadResponse } from '../controllers/upload.js';
import { requireAuth } from '../middleware/auth.js';

const STATUS_OUT = { LIVE: 'live', BETA: 'beta', COMING_SOON: 'soon' };
const STATUS_IN = { live: 'LIVE', beta: 'BETA', soon: 'COMING_SOON' };

const resources = {
  services: makeCrud({
    model: 'service', label: 'Service', createSchema: serviceSchema,
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }], slugSource: 'title',
  }),
  products: makeCrud({
    model: 'product', label: 'Product', createSchema: productSchema,
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }], slugSource: 'name',
    toDto: (p) => ({ ...p, status: STATUS_OUT[p.status] ?? 'soon' }),
    fromInput: (d) => (d.status ? { ...d, status: STATUS_IN[d.status] } : d),
  }),
  portfolio: makeCrud({
    model: 'portfolioProject', label: 'Project', createSchema: portfolioSchema,
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }], slugSource: 'title',
  }),
  team: makeCrud({
    model: 'teamMember', label: 'Team member', createSchema: teamSchema,
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  }),
};

export function buildRoutes(db, mailer) {
  const router = Router();
  const auth = authController(db);
  const contact = contactController(db, mailer);
  const site = siteController(db);
  // Public content changes only through the admin, so a short cache is safe and keeps the site fast.
  const cache = (_req, res, next) => { res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=300'); next(); };
  const r = Object.fromEntries(Object.entries(resources).map(([k, f]) => [k, f(db)]));

  const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { success: false, error: 'Too many messages from this connection. Try again in an hour' },
  });
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { success: false, error: 'Too many sign-in attempts. Try again in 15 minutes' },
  });

  // Public
  router.use(['/services', '/products', '/portfolio', '/team', '/settings'], cache);
  router.get('/settings', site.getSettings);
  router.get('/services', r.services.list);
  router.get('/services/:slug', r.services.get);
  router.get('/products', r.products.list);
  router.get('/products/:slug', r.products.get);
  router.get('/portfolio', r.portfolio.list);
  router.get('/portfolio/:slug', r.portfolio.get);
  router.get('/team', r.team.list);
  router.post('/contact', contactLimiter, contact.create);

  // Auth
  router.post('/auth/login', loginLimiter, auth.login);
  router.get('/auth/me', requireAuth, auth.me);
  router.post('/auth/change-password', requireAuth, auth.changePassword);

  // Admin (single admin account at launch)
  const admin = Router();
  admin.use(requireAuth);
  for (const key of ['services', 'products', 'portfolio', 'team']) {
    admin.get(`/${key}`, r[key].list);
    admin.post(`/${key}`, r[key].create);
    admin.put(`/${key}/:id`, r[key].update);
    admin.delete(`/${key}/:id`, r[key].remove);
  }
  admin.get('/stats', site.stats);
  admin.put('/settings', site.saveSettings);
  admin.get('/contact', contact.list);
  admin.patch('/contact/:id', contact.update);
  admin.delete('/contact/:id', contact.remove);
  admin.post('/upload', uploadImage, asyncHandler(uploadResponse));
  router.use('/admin', admin);

  return router;
}
