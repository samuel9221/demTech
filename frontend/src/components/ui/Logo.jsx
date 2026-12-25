import { Link } from 'react-router-dom';

export default function Logo({ subtitle = true }) {
  return (
    <Link to="/" className="logo" aria-label="DeMenta Technologies home">
      <img src="/images/logo-192.png" alt="" width="42" height="42" />
      <span className="logo__name">
        DeMenta
        {subtitle && <small>Technologies</small>}
      </span>
    </Link>
  );
}
