import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { loginSchema, changePasswordSchema } from '../utils/schemas.js';
import { env } from '../config/env.js';

// Compared against when the email is unknown, so response time does not reveal valid emails.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role.toLowerCase() });

export const authController = (db) => ({
  login: asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await db.user.findUnique({ where: { email } });
    const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !valid) throw new HttpError(401, 'Email or password is incorrect');
    const token = jwt.sign({ role: user.role }, env.jwtSecret, { subject: user.id, expiresIn: env.jwtExpiresIn });
    res.json({ success: true, data: { token, user: publicUser(user) } });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await db.user.findUnique({ where: { id: req.user.id } });
    if (!user) throw new HttpError(401, 'Account no longer exists');
    res.json({ success: true, data: publicUser(user) });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const user = await db.user.findUnique({ where: { id: req.user.id } });
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new HttpError(400, 'Current password is incorrect');
    }
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(newPassword, 12) } });
    res.json({ success: true, data: { changed: true } });
  }),
});
