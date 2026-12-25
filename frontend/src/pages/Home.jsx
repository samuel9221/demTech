import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ProductCard from '../components/sections/ProductCard.jsx';
import ServiceCard from '../components/sections/ServiceCard.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import ContentGate from '../components/ui/ContentGate.jsx';
import { useContent } from '../context/ContentContext.jsx';

// DRAFT COPY: edit these points to match what DeMenta really offers.
const reasons = [
  { title: 'One team for the whole job', text: 'Software, design, training and support from the same people, so nothing gets lost between suppliers.' },
  { title: 'Built for how you work', text: 'We start by understanding your school or business, then build or fix what you actually need.' },
  { title: 'Support after delivery', text: 'We train your staff and stay available when something needs fixing or changing.' },
  { title: 'Plain language, clear quotes', text: 'You know what you are getting, what it costs and when it will be ready.' },
];

export default function Home() {
  usePageTitle();
  const { products, services } = useContent();
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <SignalArcs draw className="hero__arcs" />
        <Container className="hero__inner">
          <h1 id="hero-title">Technology that works for your school or business.</h1>
          <p className="hero__lead">
            Software, graphics, computer training, IT support and repairs from a team in Uganda.
          </p>
          <div className="row">
            <Button variant="light" to="/products">See our products</Button>
            <Button variant="outline-light" to="/contact">Talk to us</Button>
          </div>
          <p className="hero__note">Makers of GoodSchool, E-Vote and deChat.</p>
        </Container>
      </section>

      <Section tone="alt" id="products" title="Our products" intro="Ready-to-use systems we build and run ourselves.">
        <ContentGate>
          <div className="grid grid--wide">
            {products.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </ContentGate>
      </Section>

      <Section id="services" title="What we do" intro="From a single repair to a complete school system.">
        <ContentGate>
          <div className="grid grid--quad">
            {services.map((s) => <ServiceCard key={s.slug} service={s} />)}
          </div>
        </ContentGate>
        <p style={{ marginTop: 'var(--space-6)' }}>
          <Button variant="ghost" to="/services">All services <Icon name="arrow" size={18} /></Button>
        </p>
      </Section>

      <Section tone="alt" id="why" title="Why work with DeMenta">
        <dl className="reasons">
          {reasons.map((r) => (
            <div key={r.title} className="reasons__item">
              <dt>{r.title}</dt>
              <dd>{r.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <CtaBand />
    </>
  );
}
