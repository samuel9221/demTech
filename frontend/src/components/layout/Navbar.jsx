import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Container from '../ui/Container.jsx';
import { navLinks } from '../../data/site.js';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <Container className="site-header__bar">
        <Logo />
        <nav className="nav" aria-label="Main">
          <ul className="nav__list">
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className="nav__link">{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Button to="/contact" size="sm" className="header-cta">Get a quote</Button>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? 'close' : 'menu'} />
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
      </Container>
      <div id="mobile-nav" className="mobile-nav" hidden={!open}>
        <nav aria-label="Mobile">
          <ul>
            {navLinks.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className="nav__link">{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Button to="/contact" className="header-cta-mobile">Get a quote</Button>
      </div>
    </header>
  );
}
