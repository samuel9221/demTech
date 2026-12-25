import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import AdminLayout from './AdminLayout.jsx';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Messages from './Messages.jsx';
import ResourcePage from './ResourcePage.jsx';
import Settings from './Settings.jsx';
import Account from './Account.jsx';
import { resources } from './resources.js';
import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import './admin.css';

function Protected() {
  const { token, user, checking } = useAuth();
  if (checking) return <p style={{ padding: '2rem' }}>Checking your session…</p>;
  if (!token || !user) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<Protected />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="messages" element={<Messages />} />
            {Object.values(resources).map((cfg) => (
              <Route key={cfg.key} path={cfg.key} element={<ResourcePage key={cfg.key} config={cfg} />} />
            ))}
            <Route path="settings" element={<Settings />} />
            <Route path="account" element={<Account />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
}
