import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

export const uploadDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Upload a JPG, PNG or WebP image')),
});

export const uploadImage = upload.single('image');

export function uploadResponse(req, res) {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload');
  res.status(201).json({ success: true, data: { url: `${env.publicApiUrl}/uploads/${req.file.filename}` } });
}
