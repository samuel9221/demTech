import { useCallback, useEffect, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import { FieldInput } from './fields.jsx';
import { toValues, toPayload } from './resources.js';

function ResourceForm({ config, item, onDone, onCancel }) {
  const { call } = useAuth();
  const [values, setValues] = useState(() => toValues(config, item));
  const [problems, setProblems] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (name) => (v) => setValues((s) => ({ ...s, [name]: v }));

  async function submit(e) {
    e.preventDefault(); setSaving(true); setError(''); setProblems({});
    try {
      const body = toPayload(config, values);
      await call(item ? `/admin/${config.key}/${item.id}` : `/admin/${config.key}`, { method: item ? 'PUT' : 'POST', body });
      onDone(item ? 'Changes saved.' : `The ${config.singular} was added.`);
    } catch (err) {
      setError(err.message); setProblems(err.fields || {}); setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <h1>{item ? `Edit ${config.singular}` : `Add ${config.singular}`}</h1>
      {error && (
        <div className="form-alert" role="alert">
          <strong>{error}</strong>
          {Object.keys(problems).length > 0 && <ul>{Object.entries(problems).map(([k, m]) => <li key={k}>{k}: {m}</li>)}</ul>}
        </div>
      )}
      {config.fields.map((f) => (
        <FieldInput key={f.name} def={f} value={values[f.name]} onChange={set(f.name)} error={problems[f.name]} />
      ))}
      <div className="row admin-form__actions">
        <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

export default function ResourcePage({ config }) {
  const { call } = useAuth();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');

  const load = useCallback(async () => {
    try { setItems(await call(`/admin/${config.key}`)); setError(''); } catch (e) { setError(e.message); }
  }, [call, config.key]);
  useEffect(() => { setItems(null); setEditing(null); setFlash(''); load(); }, [load]);

  async function remove(item) {
    if (!window.confirm(`Delete "${config.listTitle(item)}"? This cannot be undone.`)) return;
    try { await call(`/admin/${config.key}/${item.id}`, { method: 'DELETE' }); setFlash('Deleted.'); load(); } catch (e) { setError(e.message); }
  }

  if (editing) {
    return (
      <ResourceForm config={config} item={editing === 'new' ? null : editing}
        onCancel={() => setEditing(null)} onDone={(msg) => { setEditing(null); setFlash(msg); load(); }} />
    );
  }
  return (
    <>
      <div className="admin-head">
        <h1>{config.title}</h1>
        <Button onClick={() => { setFlash(''); setEditing('new'); }}>Add {config.singular}</Button>
      </div>
      {flash && <div className="form-success admin-flash" role="status">{flash}</div>}
      {error && <div className="form-alert" role="alert">{error}</div>}
      {!items ? <p>Loading…</p> : items.length === 0 ? <p>Nothing here yet. Use "Add {config.singular}".</p> : (
        <ul className="admin-list">
          {items.map((item) => (
            <li key={item.id} className="admin-item">
              <div className="admin-item__row">
                <div>
                  <span className="admin-item__title">{config.listTitle(item)}</span>
                  {(config.badges?.(item) || []).filter(Boolean).map((b) => <span key={b} className="badge admin-badge">{b}</span>)}
                  <span className="admin-item__meta">{config.listSub(item)}</span>
                </div>
                <div className="row">
                  <Button size="sm" variant="secondary" onClick={() => { setFlash(''); setEditing(item); }}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(item)}>Delete</Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
