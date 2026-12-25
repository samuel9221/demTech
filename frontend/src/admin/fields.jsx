import { useState } from 'react';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from './AuthContext.jsx';

export function ImageInput({ label, value, onChange, hint }) {
  const { upload } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setErr('');
    try { const { url } = await upload(file); onChange(url); } catch (x) { setErr(x.message); } finally { setBusy(false); e.target.value = ''; }
  }
  return (
    <div className="imgfield">
      <Field label={label} value={value} onChange={(e) => onChange(e.target.value)} hint={hint || 'Paste an image link, or upload a file (JPG, PNG or WebP, up to 3 MB).'} error={err || undefined} />
      <div className="row">
        <label className="btn btn--secondary btn--sm imgfield__upload">
          {busy ? 'Uploading…' : 'Upload image'}
          <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} />
        </label>
        {value && <img className="imgfield__preview" src={value} alt="Preview" />}
      </div>
    </div>
  );
}

export function Repeater({ label, hint, value, onChange, subfields, itemLabel = 'Item' }) {
  const update = (i, key, v) => onChange(value.map((it, idx) => (idx === i ? { ...it, [key]: v } : it)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value]; [next[i], next[j]] = [next[j], next[i]]; onChange(next);
  };
  const blank = Object.fromEntries(subfields.map((f) => [f.name, '']));
  return (
    <fieldset className="repeater">
      <legend>{label}</legend>
      {hint && <p className="field__hint">{hint}</p>}
      {value.map((item, i) => (
        <div className="repeater__item" key={i}>
          <strong>{itemLabel} {i + 1}</strong>
          {subfields.map((f) => (
            <FieldInput key={f.name} def={f} value={item[f.name] ?? ''} onChange={(v) => update(i, f.name, v)} />
          ))}
          <div className="row">
            <Button size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}>Move up</Button>
            <Button size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === value.length - 1}>Move down</Button>
            <Button size="sm" variant="ghost" onClick={() => onChange(value.filter((_, idx) => idx !== i))}>Remove</Button>
          </div>
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => onChange([...value, { ...blank }])}>Add {itemLabel.toLowerCase()}</Button>
    </fieldset>
  );
}

// Renders one form control from a field definition.
export function FieldInput({ def, value, onChange, error }) {
  const common = { label: def.label, hint: def.hint, error, name: def.name };
  switch (def.type) {
    case 'textarea':
      return <Field {...common} as="textarea" rows={def.rows || 5} value={value} onChange={(e) => onChange(e.target.value)} required={def.required} />;
    case 'strings':
      return <Field {...common} as="textarea" rows={def.rows || 5} value={value} hint={def.hint || 'One item per line.'} onChange={(e) => onChange(e.target.value)} />;
    case 'number':
      return <Field {...common} type="number" min="0" value={value} onChange={(e) => onChange(e.target.value)} />;
    case 'select':
      return (
        <Field {...common} as="select" value={value} onChange={(e) => onChange(e.target.value)}>
          {def.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </Field>
      );
    case 'checkbox':
      return (
        <label className="check">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span><strong>{def.label}</strong>{def.hint && <small>{def.hint}</small>}</span>
        </label>
      );
    case 'image':
      return <ImageInput label={def.label} hint={def.hint} value={value} onChange={onChange} />;
    case 'repeater':
      return <Repeater label={def.label} hint={def.hint} value={value} onChange={onChange} subfields={def.subfields} itemLabel={def.itemLabel} />;
    default:
      return <Field {...common} type={def.type === 'url' ? 'url' : 'text'} value={value} onChange={(e) => onChange(e.target.value)} required={def.required} />;
  }
}
