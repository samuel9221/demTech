import { useMemo, useState } from 'react';
import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import ProjectCard from '../components/sections/ProjectCard.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Portfolio() {
  usePageTitle('Portfolio');
  const { projects } = useContent();
  const [active, setActive] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(projects.map((p) => p.category))], [projects]);
  const shown = projects.filter((p) => active === 'All' || p.category === active);

  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>Our work</h1>
          <p className="page-hero__lead">A selection of projects we have built and delivered.</p>
        </Container>
      </section>

      <Section>
        <ContentGate>
          {projects.length === 0 && <p>Projects will be shown here soon.</p>}
          {categories.length > 2 && (
            <div className="filter" role="group" aria-label="Filter projects by type">
              {categories.map((c) => (
                <button key={c} type="button" className="filter__btn" aria-pressed={active === c} onClick={() => setActive(c)}>{c}</button>
              ))}
            </div>
          )}
          <div className="projects" aria-live="polite">
            {shown.map((p) => <ProjectCard key={p.slug} project={p} />)}
          </div>
        </ContentGate>
      </Section>

      <CtaBand title="Have a project in mind?" text="Tell us what you want to build and we will suggest the next step." />
    </>
  );
}
