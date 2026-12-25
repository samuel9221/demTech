import Section from '../components/ui/Section.jsx';
import Container from '../components/ui/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import ContentGate from '../components/ui/ContentGate.jsx';
import { useContent } from '../context/ContentContext.jsx';

// DRAFT COPY: Samuel will edit all text on this page. Keep claims to things that are true.
const values = [
  { title: 'Practical', text: 'We build things people will actually use, not features that look good in a demo.' },
  { title: 'Clear', text: 'We explain in plain language and give honest quotes and timelines.' },
  { title: 'Dependable', text: 'We stay available after delivery, because systems need care once they are live.' },
  { title: 'Always learning', text: 'We train people as well as deliver tools, so you can run what we build.' },
];

export default function About() {
  usePageTitle('About us');
  const { services } = useContent();
  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>About DeMenta Technologies</h1>
          <p className="page-hero__lead">A Ugandan technology company that builds software, designs, trains and supports.</p>
        </Container>
      </section>

      <Section>
        <div className="split">
          <div>
            <h2>Who we are</h2>
            <p>
              DeMenta Technologies is a technology company based in Uganda. We build custom software, design graphics,
              train people to use computers, and keep their equipment running.
            </p>
            <p>
              We also make our own products. GoodSchool helps primary and secondary schools manage learning online,
              E-Vote supports secure voting for schools and organisations, and deChat is a chat app for messaging,
              status updates and more.
            </p>
            <p>
              Our work covers the whole journey: understanding the problem, designing the system, building it,
              training your team and supporting you afterwards.
            </p>
          </div>
          <div className="split__media" aria-hidden="true">
            <img src="/images/logo.png" alt="" width="256" height="256" />
          </div>
        </div>
      </Section>

      <Section tone="alt" title="Mission and vision">
        <div className="grid grid--wide">
          <div className="statement">
            <h3>Our mission</h3>
            <p>To make dependable technology accessible to schools, businesses and communities in Uganda.</p>
          </div>
          <div className="statement">
            <h3>Our vision</h3>
            <p>A Uganda where every school and organisation runs on tools that fit the way it works.</p>
          </div>
        </div>
      </Section>

      <Section title="What we do">
        <ContentGate>
          <ul className="pill-list">
            {services.map((s) => <li key={s.slug}>{s.title}</li>)}
          </ul>
        </ContentGate>
        <p style={{ marginTop: 'var(--space-5)' }}>
          <Button variant="ghost" to="/services">Read about each service <Icon name="arrow" size={18} /></Button>
        </p>
      </Section>

      <Section tone="alt" title="How we work">
        <dl className="reasons">
          {values.map((v) => (
            <div key={v.title} className="reasons__item">
              <dt>{v.title}</dt>
              <dd>{v.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <CtaBand title="Work with us" text="Tell us about your school, business or project and we will suggest the next step." />
    </>
  );
}
