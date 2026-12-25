import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import TeamCard from '../components/sections/TeamCard.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Team() {
  usePageTitle('Our team');
  const { team } = useContent();
  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>Meet the team</h1>
          <p className="page-hero__lead">The people who build, design, teach and support at DeMenta Technologies.</p>
        </Container>
      </section>

      <Section>
        <ContentGate>
          <div className="team-grid">
            {team.map((m) => <TeamCard key={m.id} member={m} />)}
          </div>
        </ContentGate>
      </Section>

      <CtaBand title="Work with our team" text="Tell us about your school, business or project and we will get back to you within one working day." />
    </>
  );
}
