import { asyncHandler } from '../utils/asyncHandler.js';
import { settingsSchema } from '../utils/schemas.js';

export const siteController = (db) => ({
  // Public: null until the admin saves settings; the website then uses its built-in defaults.
  getSettings: asyncHandler(async (_req, res) => {
    const row = await db.siteSetting.findUnique({ where: { key: 'site' } });
    res.json({ success: true, data: row ? row.value : null });
  }),

  saveSettings: asyncHandler(async (req, res) => {
    const value = settingsSchema.parse(req.body);
    await db.siteSetting.upsert({ where: { key: 'site' }, update: { value }, create: { key: 'site', value } });
    res.json({ success: true, data: value });
  }),

  stats: asyncHandler(async (_req, res) => {
    const [newMessages, messages, services, products, projects, team] = await Promise.all([
      db.contactMessage.count({ where: { status: 'NEW' } }),
      db.contactMessage.count(),
      db.service.count(), db.product.count(), db.portfolioProject.count(), db.teamMember.count(),
    ]);
    res.json({ success: true, data: { newMessages, messages, services, products, projects, team } });
  }),
});
