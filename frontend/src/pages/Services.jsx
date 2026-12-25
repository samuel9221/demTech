import Section from '../components/ui/Section.jsx';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Services() {
  usePageTitle('Services');
  const { services } = useContent();
  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>Our services</h1>
          <p className="page-hero__lead">Software, design, training and support for schools, businesses and individuals.</p>
        </Container>
      </section>

      <Section className="service-jump-section">
        <ContentGate>
          <nav aria-label="Jump to a service">
            <ul className="pill-list pill-list--links">
              {services.map((s) => <li key={s.slug}><a href={`#${s.slug}`}>{s.title}</a></li>)}
            </ul>
          </nav>
        </ContentGate>
      </Section>

      {services.map((s, i) => (
        <Section key={s.slug} id={s.slug} tone={i % 2 === 0 ? 'default' : 'alt'} className="service-section">
          <article className="service" aria-labelledby={`${s.slug}-heading`}>
            <div className="service__main">
              <span className="card__icon service__icon"><Icon name={s.icon || 'code'} size={28} /></span>
              <h2 id={`${s.slug}-heading`}>{s.title}</h2>
              <p>{s.description}</p>
              <Button to={`/contact?service=${s.slug}`}>Ask about {s.title}</Button>
            </div>
            <div className="service__offer">
              <h3>What you can get</h3>
              <ul className="checklist">
                {s.offerings.map((o) => <li key={o}>{o}</li>)}
              </ul>
            </div>
          </article>
        </Section>
      ))}

      <CtaBand title="Not sure which service you need?" text="Describe the problem and we will suggest where to start." />
    </>
  );
}
