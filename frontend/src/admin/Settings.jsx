import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';
import { site } from '../data/site.js';
import { mergeSettings } from '../services/normalize.js';
import Button from '../components/ui/Button.jsx';
import { FieldInput } from './fields.jsx';

const contactFields = [
  ['phone', 'Phone'], ['whatsapp', 'WhatsApp number'], ['email', 'Public email address'], ['address', 'Location'], ['hours', 'Opening hours'],
];

export default function Settings() {
  const { call } = useAuth();
  const [values, setValues] = useState(null);
  const [error, setError] = useState('');
  const [problems, setProblems] = useState({});
  const [flash, setFlash] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/settings').then((saved) => {
      const m = mergeSettings(site, saved);
      setValues({ tagline: m.tagline, contact: { ...m.contact }, social: m.social.map((s) => ({ ...s })) });
    }).catch((e) => setError(e.message));
  }, []);

  async function submit(e) {
    e.preventDefault(); setSaving(true); setError(''); setProblems({}); setFlash('');
    try {
      await call('/admin/settings', { method: 'PUT', body: {
        tagline: values.tagline.trim(),
        contact: Object.fromEntries(contactFields.map(([k]) => [k, (values.contact[k] || '').trim()])),
        social: values.social.map((s) => ({ label: s.label.trim(), href: s.href.trim() })).filter((s) => s.label || s.href),
      } });
      setFlash('Settings saved.');
    } catch (err) { setError(err.message); setProblems(err.fields || {}); } finally { setSaving(false); }
  }

  if (!values) return error ? <div className="form-alert" role="alert">{error}</div> : <p>Loading…</p>;
  const setContact = (k) => (v) => setValues((s) => ({ ...s, contact: { ...s.contact, [k]: v } }));
  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <h1>Site settings</h1>
      <p>These details appear in the footer and on the Contact page.</p>
      {flash && <div className="form-success admin-flash" role="status">{flash}</div>}
      {error && (
        <div className="form-alert" role="alert"><strong>{error}</strong>
          {Object.keys(problems).length > 0 && <ul>{Object.entries(problems).map(([k, m]) => <li key={k}>{k}: {m}</li>)}</ul>}
        </div>
      )}
      <FieldInput def={{ name: 'tagline', label: 'Footer tagline', type: 'text' }} value={values.tagline} onChange={(v) => setValues((s) => ({ ...s, tagline: v }))} />
      {contactFields.map(([k, label]) => (
        <FieldInput key={k} def={{ name: k, label, type: 'text' }} value={values.contact[k] || ''} onChange={setContact(k)} />
      ))}
      <FieldInput def={{ name: 'social', label: 'Social media links', type: 'repeater', itemLabel: 'Link', hint: 'Use full links starting with https://', subfields: [
        { name: 'label', label: 'Name (for example Facebook)', type: 'text' }, { name: 'href', label: 'Full link', type: 'url' },
      ] }} value={values.social} onChange={(v) => setValues((s) => ({ ...s, social: v }))} />
      <div className="row admin-form__actions"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button></div>
    </form>
  );
}
