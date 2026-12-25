import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/ui/Button.jsx';

const filters = [['', 'All'], ['new', 'New'], ['read', 'Read'], ['archived', 'Archived']];
const typeLabel = { general: 'Enquiry', demo_request: 'Demo request', support: 'Support' };

export default function Messages() {
  const { call } = useAuth();
  const { refreshStats } = useOutletContext();
  const [filter, setFilter] = useState('');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    try { setItems(await call(`/admin/contact${filter ? `?status=${filter}` : ''}`)); setError(''); } catch (e) { setError(e.message); }
  }, [call, filter]);
  useEffect(() => { load(); }, [load]);

  async function setStatus(m, status) {
    try { await call(`/admin/contact/${m.id}`, { method: 'PATCH', body: { status } }); await load(); refreshStats(); } catch (e) { setError(e.message); }
  }
  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return;
    try { await call(`/admin/contact/${m.id}`, { method: 'DELETE' }); await load(); refreshStats(); } catch (e) { setError(e.message); }
  }
  function toggle(m) {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    if (next && m.status === 'new') setStatus(m, 'read');
  }

  return (
    <>
      <h1>Messages</h1>
      <div className="filter" role="group" aria-label="Filter messages">
        {filters.map(([v, label]) => (
          <button key={label} type="button" className="filter__btn" aria-pressed={filter === v} onClick={() => setFilter(v)}>{label}</button>
        ))}
      </div>
      {error && <div className="form-alert" role="alert">{error}</div>}
      {!items ? <p>Loading…</p> : items.length === 0 ? <p>No messages here yet.</p> : (
        <ul className="admin-list">
          {items.map((m) => (
            <li key={m.id} className={`admin-item ${m.status === 'new' ? 'admin-item--new' : ''}`}>
              <button type="button" className="admin-item__head" aria-expanded={openId === m.id} onClick={() => toggle(m)}>
                <span className="admin-item__title">{m.subject}</span>
                <span className="admin-item__meta">{m.name} · {new Date(m.createdAt).toLocaleString()} · {typeLabel[m.type]}{m.status === 'new' ? ' · NEW' : ''}</span>
              </button>
              {openId === m.id && (
                <div className="admin-item__body">
                  <p className="admin-msg">{m.message}</p>
                  <dl className="admin-facts">
                    <div><dt>Email</dt><dd><a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>{m.email}</a></dd></div>
                    {m.phone && <div><dt>Phone</dt><dd><a href={`tel:${m.phone.replace(/\s/g, '')}`}>{m.phone}</a></dd></div>}
                    {m.product && <div><dt>Product</dt><dd>{m.product.name}</dd></div>}
                  </dl>
                  <div className="row">
                    <Button size="sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}>Reply by email</Button>
                    {m.status !== 'archived' && <Button size="sm" variant="secondary" onClick={() => setStatus(m, 'archived')}>Archive</Button>}
                    {m.status === 'archived' && <Button size="sm" variant="secondary" onClick={() => setStatus(m, 'read')}>Restore</Button>}
                    <Button size="sm" variant="ghost" onClick={() => remove(m)}>Delete</Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
