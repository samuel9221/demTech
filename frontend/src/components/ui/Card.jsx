import { Link } from 'react-router-dom';

export default function Card({ to, href, feature = false, className = '', children }) {
  const cls = `card ${feature ? 'card--feature' : ''} ${className}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  if (href) return <a href={href} className={cls} target="_blank" rel="noopener noreferrer">{children}</a>;
  return <div className={cls}>{children}</div>;
}
