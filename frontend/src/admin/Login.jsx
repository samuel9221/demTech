import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Field from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from './AuthContext.jsx';

export default function Login() {
  const { token, user, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (token && user) return <Navigate to="/admin" replace />;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await login(email, password); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <main className="admin-login">
      <form className="admin-login__card" onSubmit={submit}>
        <img src="/images/logo-192.png" alt="" width="64" height="64" />
        <h1>Admin sign in</h1>
        {error && <div className="form-alert" role="alert">{error}</div>}
        <Field label="Email" type="email" name="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field label="Password" type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        <a href="/">Back to website</a>
      </form>
    </main>
  );
}
