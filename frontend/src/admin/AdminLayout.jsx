import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Icon from '../components/ui/Icon.jsx';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/messages', label: 'Messages', badge: true },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/portfolio', label: 'Portfolio' },
  { to: '/admin/team', label: 'Team' },
  { to: '/admin/settings', label: 'Site settings' },
  { to: '/admin/account', label: 'Account' },
];

export default function AdminLayout() {
  const { user, logout, call } = useAuth();
  const [stats, setStats] = useState(null);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const refreshStats = useCallback(() => call('/admin/stats').then(setStats).catch(() => {}), [call]);
  useEffect(() => { refreshStats(); setOpen(false); }, [pathname, refreshStats]);
  useEffect(() => {
    const meta = document.createElement('meta'); meta.name = 'robots'; meta.content = 'noindex, nofollow';
    document.head.appendChild(meta); document.title = 'Admin | DeMenta Technologies';
    return () => meta.remove();
  }, []);

  return (
    <div className="admin">
      <header className="admin__bar">
        <button type="button" className="nav-toggle admin__toggle" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? 'close' : 'menu'} /><span className="sr-only">Menu</span>
        </button>
        <strong className="admin__brand">DeMenta admin</strong>
        <span className="admin__spacer" />
        <a href="/" target="_blank" rel="noopener noreferrer">View site</a>
        <span className="admin__user">{user?.email}</span>
        <button type="button" className="admin__link" onClick={logout}>Sign out</button>
      </header>
      <nav id="admin-nav" className={`admin__nav ${open ? 'is-open' : ''}`} aria-label="Admin">
        <ul>
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end}>
                {l.label}
                {l.badge && stats?.newMessages > 0 && <span className="admin__badge" aria-label={`${stats.newMessages} new`}>{stats.newMessages}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="admin__main" id="admin-main">
        <Outlet context={{ stats, refreshStats }} />
      </main>
    </div>
  );
}
