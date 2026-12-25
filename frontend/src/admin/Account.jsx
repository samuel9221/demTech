import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';

export default function Account() {
  const { call, user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault(); setError(''); setFlash('');
    if (form.newPassword.length < 10) return setError('Use at least 10 characters for the new password.');
    if (form.newPassword !== form.confirm) return setError('The new passwords do not match.');
    setBusy(true);
    try {
      await call('/auth/change-password', { method: 'POST', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
      setFlash('Password changed.'); setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { setError(err.fields?.newPassword || err.message); } finally { setBusy(false); }
  }
  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <h1>Account</h1>
      <p>Signed in as <strong>{user?.email}</strong>.</p>
      {flash && <div className="form-success admin-flash" role="status">{flash}</div>}
      {error && <div className="form-alert" role="alert">{error}</div>}
      <Field label="Current password" type="password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} />
      <Field label="New password" type="password" autoComplete="new-password" hint="At least 10 characters." value={form.newPassword} onChange={set('newPassword')} />
      <Field label="Repeat new password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />
      <div className="row admin-form__actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</Button></div>
    </form>
  );
}
