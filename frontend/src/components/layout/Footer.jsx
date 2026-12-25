import { Link } from 'react-router-dom';
import Container from '../ui/Container.jsx';
import Logo from '../ui/Logo.jsx';
import { navLinks } from '../../data/site.js';
import { useContent } from '../../context/ContentContext.jsx';

export default function Footer() {
  const { settings: site, products } = useContent();
  const contact = site.contact;
  return (
    <footer className="site-footer">
      <Container>
        <div className="site-footer__grid">
          <div>
            <Logo />
            <p style={{ marginTop: 'var(--space-4)' }}>{site.tagline}</p>
          </div>
          <nav aria-label="Footer">
            <h2>Explore</h2>
            <ul>
              {navLinks.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
            </ul>
          </nav>
          <div>
            <h2>Products</h2>
            <ul>
              {products.map((p) => (
                <li key={p.slug}>{p.href
                  ? <a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}</a>
                  : <Link to="/products">{p.name}</Link>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li>{contact.address}</li>
              <li><a href={`tel:${(contact.phone || '').replace(/\s/g, '')}`}>{contact.phone}</a></li>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li>{contact.hours}</li>
            </ul>
          </div>
        </div>
        <div className="site-footer__legal">
          <span>&copy; {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <span>{site.social.map((s, i) => (
            <span key={s.label}>{i > 0 && ' | '}<a href={s.href}>{s.label}</a></span>
          ))}</span>
        </div>
      </Container>
    </footer>
  );
}
