import { useParams } from 'react-router-dom';
import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import ScreenGallery from '../components/sections/ScreenGallery.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import NotFound from './NotFound.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, status } = useContent();
  const product = products.find((p) => p.slug === slug);
  usePageTitle(product ? product.name : status === 'ready' ? 'Product not found' : 'Products');
  if (status !== 'ready') return <Section><ContentGate /></Section>;
  if (!product) return <NotFound />;

  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <Badge status={product.status} />
          <h1 style={{ marginTop: 'var(--space-4)' }}>{product.name}</h1>
          <p className="page-hero__lead">{product.tagline}</p>
          <div className="row" style={{ marginTop: 'var(--space-5)' }}>
            {product.href && <Button variant="light" href={product.href}>Open {product.name}</Button>}
            <Button variant="outline-light" to={`/contact?type=demo_request&product=${product.slug}`}>Request a demo</Button>
          </div>
        </Container>
      </section>

      <Section>
        <div className="split split--top">
          <div>
            <h2>About {product.name}</h2>
            {product.description.map((para) => <p key={para}>{para}</p>)}
          </div>
          {product.audience && (
            <aside className="statement" aria-label="Who it is for">
              <h3>Who it is for</h3>
              <p>{product.audience}</p>
            </aside>
          )}
        </div>
      </Section>

      {product.features.length > 0 && (
        <Section tone="alt" title="What it does">
          <dl className="reasons reasons--wide">
            {product.features.map((f) => (
              <div key={f.title} className="reasons__item">
                <dt>{f.title}</dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section title="See it">
        <ScreenGallery screens={product.screens} productName={product.name} />
      </Section>

      <CtaBand title={`Interested in ${product.name}?`} text="Request a demo and we will show you how it can work for you." />
    </>
  );
}
