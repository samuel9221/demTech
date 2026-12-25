import Container from './Container.jsx';

export default function Section({ tone = 'default', id, title, intro, className = '', children }) {
  const toneClass = tone === 'alt' ? 'section--alt' : tone === 'brand' ? 'section--brand' : '';
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={`section ${toneClass} ${className}`}>
      <Container>
        {title && (
          <div className="section__head">
            <h2 id={headingId}>{title}</h2>
            {intro && <p>{intro}</p>}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
