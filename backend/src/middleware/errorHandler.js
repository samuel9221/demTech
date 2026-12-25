import { ZodError } from 'zod';
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

export function notFound(_req, _res, next) {
  next(new HttpError(404, 'Endpoint not found'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues) fields[issue.path.join('.') || 'body'] = issue.message;
    return res.status(400).json({ success: false, error: 'Check the highlighted fields', fields });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ success: false, error: err.message });
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 3 MB or smaller' : 'Upload failed';
    return res.status(400).json({ success: false, error: msg });
  }
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ success: false, error: 'Invalid JSON' });
  if (err?.code === 'P2002') return res.status(409).json({ success: false, error: 'That slug or email is already in use' });
  if (err?.code === 'P2025') return res.status(404).json({ success: false, error: 'Item not found' });
  console.error(err);
  return res.status(500).json({ success: false, error: env.isProd ? 'Something went wrong' : String(err?.message || err) });
}
