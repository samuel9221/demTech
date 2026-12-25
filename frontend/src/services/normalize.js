// Turns API rows into the shapes the pages use.
const paragraphs = (text = '') => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export const normService = (s) => ({ ...s, offerings: s.features || [] });

export const normProduct = (p) => ({
  id: p.id, slug: p.slug, name: p.name, tagline: p.tagline, status: p.status,
  href: p.linkUrl || null, description: paragraphs(p.description), audience: p.audience || '',
  features: p.features || [], screens: p.screens || [],
});

export const normProject = (p) => ({
  id: p.id, slug: p.slug, title: p.title, category: p.category || 'Other', featured: !!p.featured,
  placeholder: !!p.placeholder, summary: p.summary, description: paragraphs(p.description),
  highlights: p.highlights || [], href: p.linkUrl || null,
  image: p.imageUrl ? { src: p.imageUrl, alt: `${p.title} screenshot`, thumb: p.thumbUrl ? { src: p.thumbUrl } : undefined } : null,
});

export const normMember = (t) => ({
  id: t.id, name: t.name, role: t.role, bio: t.bio, photo: t.photoUrl || null,
  links: t.socialLinks || {}, placeholder: !!t.placeholder,
});

export function mergeSettings(defaults, saved) {
  if (!saved) return defaults;
  return {
    ...defaults,
    tagline: saved.tagline ?? defaults.tagline,
    contact: { ...defaults.contact, ...(saved.contact || {}) },
    social: saved.social ?? defaults.social,
  };
}
