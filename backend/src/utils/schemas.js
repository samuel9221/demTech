import { z } from 'zod';

const text = (max) => z.string().trim().min(1).max(max);
const optionalText = (max) => z.string().trim().max(max).optional().nullable().transform((v) => v || null);
const optionalUrl = z.union([z.literal(''), z.string().trim().url().max(500)]).optional().nullable().transform((v) => v || null);
const media = z.string().trim().max(500).optional().nullable().transform((v) => v || null); // absolute URL or /uploads/...
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens').max(80).optional();
const order = z.coerce.number().int().min(0).max(10000).default(0);

export const serviceSchema = z.object({
  title: text(120), slug, summary: text(300), description: text(5000),
  features: z.array(text(200)).max(20).default([]), icon: optionalText(40), order,
});

const featureItem = z.object({ title: text(80), text: text(300) });
const screenItem = z.object({ src: text(500), alt: text(200), caption: text(200) });

export const productSchema = z.object({
  name: text(80), slug, tagline: text(200), description: text(5000),
  features: z.array(featureItem).max(30).default([]),
  screens: z.array(screenItem).max(12).default([]),
  audience: optionalText(200), imageUrl: media,
  status: z.enum(['live', 'beta', 'soon']).default('soon'),
  linkUrl: optionalUrl, order,
});

export const portfolioSchema = z.object({
  title: text(120), slug, category: text(40).default('Other'), clientName: optionalText(120),
  summary: text(300), description: text(5000),
  imageUrl: media, thumbUrl: media, linkUrl: optionalUrl,
  highlights: z.array(text(200)).max(20).default([]),
  featured: z.boolean().default(false), placeholder: z.boolean().default(false),
});

export const teamSchema = z.object({
  name: text(100), role: text(100), bio: text(1500), photoUrl: media,
  socialLinks: z.record(z.string().max(30), z.string().url().max(300)).optional().nullable(),
  placeholder: z.boolean().default(false), order,
});

const settingText = (max) => z.string().trim().max(max).default('');
export const settingsSchema = z.object({
  tagline: settingText(200),
  contact: z.object({
    phone: settingText(40), whatsapp: settingText(40), email: settingText(120),
    address: settingText(200), hours: settingText(120),
  }),
  social: z.array(z.object({
    label: text(30), href: z.string().trim().max(300).regex(/^(#|https?:\/\/)/, 'Use a full link starting with https://'),
  })).max(8).default([]),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, 'Use digits, spaces, + and - only').optional().transform((v) => v || null),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(3000),
  type: z.enum(['general', 'demo_request', 'support']).default('general'),
  productSlug: z.string().trim().max(80).optional(),
  website: z.string().max(200).optional(), // honeypot: real visitors leave this empty
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'Use at least 10 characters').max(200),
});

export const messageUpdateSchema = z.object({ status: z.enum(['new', 'read', 'archived']) });
