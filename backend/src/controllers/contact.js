import { asyncHandler } from '../utils/asyncHandler.js';
import { contactSchema, messageUpdateSchema } from '../utils/schemas.js';

const dto = (m) => ({
  id: m.id, name: m.name, email: m.email, phone: m.phone, subject: m.subject, message: m.message,
  type: m.type.toLowerCase(), status: m.status.toLowerCase(), createdAt: m.createdAt,
  product: m.product ? { id: m.product.id, name: m.product.name } : null,
});

export const contactController = (db, mailer) => ({
  create: asyncHandler(async (req, res) => {
    const input = contactSchema.parse(req.body);
    // Honeypot: bots fill the hidden field. Pretend success and store nothing.
    if (input.website) return res.status(201).json({ success: true, data: { received: true } });

    const product = input.productSlug
      ? await db.product.findUnique({ where: { slug: input.productSlug } })
      : null;
    const row = await db.contactMessage.create({
      data: {
        name: input.name, email: input.email, phone: input.phone, subject: input.subject,
        message: input.message, type: input.type.toUpperCase(), productId: product?.id ?? null,
      },
    });
    // The message is already saved, so an email problem must never fail the request.
    // We wait for the email (up to 8 seconds) because serverless hosting stops work once the reply is sent.
    if (mailer) {
      try {
        await Promise.race([
          mailer.sendContactNotification({ ...input, productName: product?.name }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('email timed out')), 8000)),
        ]);
      } catch (err) {
        console.error('Contact email failed:', err.message);
      }
    }
    res.status(201).json({ success: true, data: { received: true, id: row.id } });
  }),

  list: asyncHandler(async (req, res) => {
    const where = {};
    const status = String(req.query.status || '').toUpperCase();
    if (['NEW', 'READ', 'ARCHIVED'].includes(status)) where.status = status;
    const rows = await db.contactMessage.findMany({
      where, orderBy: { createdAt: 'desc' }, include: { product: { select: { id: true, name: true } } },
    });
    res.json({ success: true, data: rows.map(dto) });
  }),

  update: asyncHandler(async (req, res) => {
    const { status } = messageUpdateSchema.parse(req.body);
    const row = await db.contactMessage.update({ where: { id: req.params.id }, data: { status: status.toUpperCase() } });
    res.json({ success: true, data: dto(row) });
  }),

  remove: asyncHandler(async (req, res) => {
    await db.contactMessage.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { id: req.params.id } });
  }),
});
