import { Link, useOutletContext } from 'react-router-dom';

export default function Dashboard() {
  const { stats } = useOutletContext();
  const cards = stats && [
    { label: 'New messages', value: stats.newMessages, to: '/admin/messages', hot: stats.newMessages > 0 },
    { label: 'Services', value: stats.services, to: '/admin/services' },
    { label: 'Products', value: stats.products, to: '/admin/products' },
    { label: 'Portfolio projects', value: stats.projects, to: '/admin/portfolio' },
    { label: 'Team members', value: stats.team, to: '/admin/team' },
  ];
  return (
    <>
      <h1>Dashboard</h1>
      <p>Everything on the public website is managed here. Changes can take up to 30 seconds to appear for visitors.</p>
      {!stats ? <p>Loading…</p> : (
        <div className="admin-cards">
          {cards.map((c) => (
            <Link key={c.label} to={c.to} className={`admin-card ${c.hot ? 'admin-card--hot' : ''}`}>
              <span className="admin-card__value">{c.value}</span>
              <span>{c.label}</span>
            </Link>
          ))}
        </div>
      )}
      <h2>Quick tips</h2>
      <ul className="checklist">
        <li>Placeholder items are marked on the Portfolio and Team lists. Edit them to show real details.</li>
        <li>Contact details, social links and the footer text live under Site settings.</li>
        <li>Upload screenshots as JPG, PNG or WebP, up to 3 MB each.</li>
      </ul>
    </>
  );
}
