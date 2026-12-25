import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, apiUpload } from '../services/api.js';

const KEY = 'dementa_admin_token';
const AuthContext = createContext(null);

// sessionStorage: the sign-in ends when the browser tab is closed.
const read = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
const write = (v) => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* private mode */ } };

export function AuthProvider({ children }) {
  const [token, setToken] = useState(read);
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(read()));

  const logout = useCallback(() => { write(null); setToken(null); setUser(null); }, []);

  useEffect(() => {
    if (!token) { setChecking(false); return undefined; }
    let live = true;
    api('/auth/me', { token }).then((u) => live && setUser(u)).catch(() => live && logout()).finally(() => live && setChecking(false));
    return () => { live = false; };
  }, [token, logout]);

  const login = useCallback(async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    write(data.token); setToken(data.token); setUser(data.user);
  }, []);

  // Authenticated request. An expired session signs the admin out.
  const call = useCallback(async (path, opts = {}) => {
    try { return await api(path, { ...opts, token }); } catch (err) {
      if (err.status === 401) logout();
      throw err;
    }
  }, [token, logout]);

  const upload = useCallback((file) => apiUpload(file, token), [token]);

  const value = useMemo(() => ({ token, user, checking, login, logout, call, upload }), [token, user, checking, login, logout, call, upload]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
