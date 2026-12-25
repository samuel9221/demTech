import { iconNames } from '../components/ui/Icon.jsx';

// Field definitions for each content type managed in the admin.
export const resources = {
  services: {
    key: 'services', title: 'Services', singular: 'service',
    listTitle: (i) => i.title, listSub: (i) => i.summary,
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'Web address name (optional)', type: 'text', hint: 'Lowercase letters, numbers and hyphens. Leave blank to create it from the title.', omitEmpty: true },
      { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2, required: true, hint: 'Shown on cards. One or two sentences.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4, required: true },
      { name: 'features', label: 'What you can get', type: 'strings', hint: 'One item per line.' },
      { name: 'icon', label: 'Icon', type: 'select', options: iconNames.filter((n) => !['menu', 'close', 'arrow'].includes(n)).map((n) => [n, n]), default: 'code' },
      { name: 'order', label: 'Display order', type: 'number', hint: 'Smaller numbers appear first.' },
    ],
  },
  products: {
    key: 'products', title: 'Products', singular: 'product',
    listTitle: (i) => i.name, listSub: (i) => i.tagline,
    badges: (i) => [{ live: 'Live', beta: 'Beta', soon: 'Coming soon' }[i.status]],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'slug', label: 'Web address name (optional)', type: 'text', omitEmpty: true, hint: 'Leave blank to create it from the name.' },
      { name: 'tagline', label: 'Tagline', type: 'text', required: true },
      { name: 'status', label: 'Status', type: 'select', options: [['live', 'Live'], ['beta', 'Beta'], ['soon', 'Coming soon']], default: 'soon' },
      { name: 'linkUrl', label: 'Link to open the product', type: 'url', hint: 'For example https://chat.dementa.space. Leave blank if there is none.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 6, required: true, hint: 'Leave a blank line between paragraphs.' },
      { name: 'audience', label: 'Who it is for', type: 'text' },
      { name: 'features', label: 'Features', type: 'repeater', itemLabel: 'Feature', subfields: [
        { name: 'title', label: 'Feature name', type: 'text' }, { name: 'text', label: 'One-line description', type: 'text' },
      ] },
      { name: 'screens', label: 'Screenshots', type: 'repeater', itemLabel: 'Screenshot', hint: 'The first screenshot is also shown on the Products page.', subfields: [
        { name: 'src', label: 'Image', type: 'image' }, { name: 'alt', label: 'Describe the image (for screen readers)', type: 'text' }, { name: 'caption', label: 'Caption', type: 'text' },
      ] },
      { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
  portfolio: {
    key: 'portfolio', title: 'Portfolio', singular: 'project',
    listTitle: (i) => i.title, listSub: (i) => `${i.category}: ${i.summary}`,
    badges: (i) => [i.placeholder && 'Placeholder', i.featured && 'Featured'],
    fields: [
      { name: 'title', label: 'Project name', type: 'text', required: true },
      { name: 'slug', label: 'Web address name (optional)', type: 'text', omitEmpty: true },
      { name: 'category', label: 'Type', type: 'text', required: true, default: 'Web platform', hint: 'For example Web platform, Business system or Graphic design. Visitors can filter by this.' },
      { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2, required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 6, required: true, hint: 'Leave a blank line between paragraphs.' },
      { name: 'highlights', label: 'What it does', type: 'strings' },
      { name: 'linkUrl', label: 'Live link', type: 'url', hint: 'Leave blank if the project is not public.' },
      { name: 'imageUrl', label: 'Main image', type: 'image' },
      { name: 'thumbUrl', label: 'Card image (optional)', type: 'image', hint: 'A tighter crop used on the Portfolio page cards. Falls back to the main image.' },
      { name: 'clientName', label: 'Client (optional)', type: 'text' },
      { name: 'featured', label: 'Featured', type: 'checkbox', hint: 'Shown large at the top of the Portfolio page.' },
      { name: 'placeholder', label: 'Placeholder', type: 'checkbox', hint: 'Shows a "coming soon" card with no details page. Untick when the project is real.' },
    ],
  },
  team: {
    key: 'team', title: 'Team', singular: 'team member',
    listTitle: (i) => i.name, listSub: (i) => i.role,
    badges: (i) => [i.placeholder && 'Placeholder'],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'text', required: true },
      { name: 'bio', label: 'Short bio', type: 'textarea', rows: 4, required: true },
      { name: 'photoUrl', label: 'Photo', type: 'image', hint: 'A square photo works best. Leave blank to show an icon.' },
      { name: 'socialLinks', label: 'Links', type: 'repeater', itemLabel: 'Link', subfields: [
        { name: 'label', label: 'Name (for example LinkedIn)', type: 'text' }, { name: 'href', label: 'Full link', type: 'url' },
      ],
      from: (obj) => Object.entries(obj || {}).map(([label, href]) => ({ label, href })),
      to: (rows) => Object.fromEntries(rows.filter((r) => r.label.trim() && r.href.trim()).map((r) => [r.label.trim(), r.href.trim()])) },
      { name: 'placeholder', label: 'Placeholder', type: 'checkbox', hint: 'Shows a generic avatar. Untick when this is a real person.' },
      { name: 'order', label: 'Display order', type: 'number' },
    ],
  },
};

const empty = (f) => (f.default !== undefined ? f.default : f.type === 'checkbox' ? false : f.type === 'repeater' ? [] : f.type === 'number' ? 0 : '');

export function toValues(config, item) {
  const out = {};
  for (const f of config.fields) {
    const raw = item ? item[f.name] : undefined;
    if (f.from) out[f.name] = f.from(raw, item);
    else if (!item || raw === undefined || raw === null) out[f.name] = empty(f);
    else if (f.type === 'strings') out[f.name] = (raw || []).join('\n');
    else if (f.type === 'repeater') out[f.name] = raw.map((r) => ({ ...r }));
    else out[f.name] = raw;
  }
  return out;
}

export function toPayload(config, values) {
  const out = {};
  for (const f of config.fields) {
    const v = values[f.name];
    if (f.to) out[f.name] = f.to(v);
    else if (f.type === 'strings') out[f.name] = v.split('\n').map((l) => l.trim()).filter(Boolean);
    else if (f.type === 'number') out[f.name] = Number(v) || 0;
    else if (f.type === 'checkbox') out[f.name] = !!v;
    else if (f.type === 'repeater') {
      out[f.name] = v.map((row) => Object.fromEntries(Object.entries(row).map(([k, x]) => [k, String(x).trim()]))).filter((row) => Object.values(row).some(Boolean));
    } else {
      const t = typeof v === 'string' ? v.trim() : v;
      if (f.omitEmpty && !t) continue;
      out[f.name] = t;
    }
  }
  return out;
}
