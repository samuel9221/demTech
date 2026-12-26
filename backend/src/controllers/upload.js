import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

export const uploadDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Files are held in memory, then sent to Cloudinary (production) or the uploads folder (local development).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Upload a JPG, PNG or WebP image')),
});

export const uploadImage = upload.single('image');

async function toCloudinary(file) {
  const m = /^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/.exec(env.cloudinaryUrl);
  if (!m) throw new HttpError(500, 'CLOUDINARY_URL is not valid');
  const [, key, secret, cloud] = m;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = 'dementa';
  const signature = crypto.createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname);
  form.append('api_key', key); form.append('timestamp', timestamp); form.append('folder', folder); form.append('signature', signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.secure_url) throw new HttpError(502, json?.error?.message || 'Image storage failed. Try again.');
  // f_auto,q_auto lets Cloudinary send the smallest good-looking format to each visitor.
  return json.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
}

export async function uploadResponse(req, res) {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload');
  let url;
  if (env.cloudinaryUrl) {
    url = await toCloudinary(req.file);
  } else if (env.isServerless) {
    throw new HttpError(503, 'Image uploads are not set up yet. Add CLOUDINARY_URL, or paste an image link instead.');
  } else {
    await fs.mkdir(uploadDir, { recursive: true });
    const name = `${crypto.randomUUID()}${EXT[req.file.mimetype]}`;
    await fs.writeFile(path.join(uploadDir, name), req.file.buffer);
    url = `${env.publicApiUrl}/uploads/${name}`;
  }
  res.status(201).json({ success: true, data: { url } });
}
