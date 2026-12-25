import { useState } from 'react';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Field from '../components/ui/Field.jsx';
import Icon, { iconNames } from '../components/ui/Icon.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
const services = [
  { slug: 'graphics-design', title: 'Graphics design', icon: 'palette', summary: 'Logos, branding, posters, flyers and social media graphics.' },
  { slug: 'custom-software', title: 'Custom software building', icon: 'code', summary: 'Web, mobile and business systems built around how you work.' },
  { slug: 'system-analysis-design', title: 'System analysis and design', icon: 'diagram', summary: 'We study your processes and design the right system.' },
];
const products = [
  { slug: 'goodschool', name: 'GoodSchool', tagline: 'A learning management system for schools.', status: 'live', href: null },
  { slug: 'e-vote', name: 'E-Vote', tagline: 'Electronic voting for organisations.', status: 'soon', href: null },
  { slug: 'dechat', name: 'deChat', tagline: 'Messaging, status updates and movies.', status: 'live', href: null },
];

const swatches = [
  ['Brand', '#262262', '--brand, from the logo'],
  ['Brand deep', '#1a1747', '--brand-deep'],
  ['Primary', '#2f5bea', '--primary, buttons and links'],
  ['Primary strong', '#2449c4', '--primary-strong, hover'],
  ['Accent', '#6c95ff', '--accent, focus rings'],
  ['Tint', '#e8edff', '--tint'],
  ['Alt background', '#f3f5fd', '--bg-alt'],
  ['Text', '#1a1b33', '--text'],
];

export default function StyleGuide() {
  const [email, setEmail] = useState('');
  return (
    <>
      <Section title="Design system" intro="Colours, type and components used across the DeMenta website.">
        <div className="swatches">
          {swatches.map(([name, hex, note]) => (
            <div className="swatch" key={name}>
              <div className="swatch__chip" style={{ background: hex }} />
              <div className="swatch__meta"><strong>{name}</strong>{hex}<br />{note}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="alt" title="Typography" intro="Bricolage Grotesque for headings, Figtree for body text.">
        <div className="stack">
          <h1>Heading one for page titles</h1>
          <h2>Heading two for sections</h2>
          <h3>Heading three for cards</h3>
          <p>Body text is set at a comfortable size with a line length under 70 characters, so it stays easy to read on phones and desktops.</p>
        </div>
      </Section>

      <Section title="Buttons and badges">
        <div className="stack">
          <div className="row">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button size="sm">Small</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="row"><Badge status="live" /><Badge status="beta" /><Badge status="soon" /></div>
        </div>
      </Section>

      <Section tone="alt" title="Cards">
        <div className="grid grid--auto">
          {services.slice(0, 3).map((s) => (
            <Card key={s.slug} to="/services">
              <span className="card__icon"><Icon name={s.icon} /></span>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
            </Card>
          ))}
        </div>
        <div className="grid grid--wide" style={{ marginTop: 'var(--space-6)' }}>
          {products.map((p) => (
            <Card key={p.slug} feature href={p.href || undefined}>
              <Badge status={p.status} />
              <h3>{p.name}</h3>
              <p>{p.tagline}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Icons" intro="Use these names in the icon field when adding a service.">
        <ul className="pill-list">
          {iconNames.map((n) => <li key={n}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><Icon name={n} size={18} />{n}</span></li>)}
        </ul>
      </Section>

      <Section title="Form fields">
        <form className="form-grid" onSubmit={(e) => e.preventDefault()} noValidate>
          <Field label="Full name" name="name" autoComplete="name" />
          <Field label="Email" name="email" type="email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} hint="We reply within one working day."
            error={email && !email.includes('@') ? 'Enter a valid email address.' : undefined} />
          <Field label="Service" as="select" name="service" className="full">
            {services.map((s) => <option key={s.slug}>{s.title}</option>)}
          </Field>
          <Field label="Message" as="textarea" name="message" className="full" />
          <div className="full"><Button type="submit">Send message</Button></div>
        </form>
      </Section>

      <Section tone="brand" title="Brand section with signal arcs">
        <SignalArcs style={{ width: 'min(30rem, 80vw)', right: '-6rem', top: '-4rem', color: '#fff' }} />
        <p>The arcs come from the logo and are used sparingly as a background motif.</p>
        <Button variant="light" to="/contact">Contact us</Button>
      </Section>
    </>
  );
}
