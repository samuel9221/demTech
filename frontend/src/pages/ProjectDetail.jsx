import { useParams } from 'react-router-dom';
import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import NotFound from './NotFound.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { projects, status } = useContent();
  const project = projects.find((p) => p.slug === slug && !p.placeholder);
  usePageTitle(project ? project.title : status === 'ready' ? 'Project not found' : 'Portfolio');
  if (status !== 'ready') return <Section><ContentGate /></Section>;
  if (!project) return <NotFound />;

  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <span className="badge">{project.category}</span>
          <h1 style={{ marginTop: 'var(--space-4)' }}>{project.title}</h1>
          <p className="page-hero__lead">{project.summary}</p>
          {project.href && (
            <div className="row" style={{ marginTop: 'var(--space-5)' }}>
              <Button variant="light" href={project.href}>Visit {project.href.replace(/^https?:\/\//, '')}</Button>
            </div>
          )}
        </Container>
      </section>

      <Section>
        {project.image && (
          <figure className="project-hero-shot">
            <img src={project.image.src} alt={project.image.alt} decoding="async" />
          </figure>
        )}
        <div className="split split--top">
          <div>
            <h2>About the project</h2>
            {project.description.map((para) => <p key={para}>{para}</p>)}
          </div>
          {project.highlights.length > 0 && (
            <div>
              <h3>What it does</h3>
              <ul className="checklist">
                {project.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </div>
          )}
        </div>
      </Section>

      <CtaBand title="Want something like this?" text="Tell us about your idea and we will suggest how to build it." />
    </>
  );
}
