import { asyncHandler } from './asyncHandler.js';
import { slugify } from './slugify.js';
import { HttpError } from './httpError.js';

/**
 * Builds list/get/create/update/remove handlers for a Prisma model.
 * Returns a factory so the database client is injected (keeps the app testable).
 */
export function makeCrud({ model, label, createSchema, orderBy, slugSource, toDto = (x) => x, fromInput = (x) => x }) {
  const updateSchema = createSchema.partial();
  const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });

  return (db) => ({
    list: asyncHandler(async (_req, res) => {
      const rows = await db[model].findMany({ orderBy });
      ok(res, rows.map(toDto));
    }),
    get: asyncHandler(async (req, res) => {
      const row = await db[model].findUnique({ where: { slug: req.params.slug } });
      if (!row) throw new HttpError(404, `${label} not found`);
      ok(res, toDto(row));
    }),
    create: asyncHandler(async (req, res) => {
      const data = fromInput(createSchema.parse(req.body));
      if (slugSource && !data.slug) data.slug = slugify(data[slugSource]);
      const row = await db[model].create({ data });
      ok(res, toDto(row), 201);
    }),
    update: asyncHandler(async (req, res) => {
      const data = fromInput(updateSchema.parse(req.body));
      const row = await db[model].update({ where: { id: req.params.id }, data });
      ok(res, toDto(row));
    }),
    remove: asyncHandler(async (req, res) => {
      await db[model].delete({ where: { id: req.params.id } });
      ok(res, { id: req.params.id });
    }),
  });
}
