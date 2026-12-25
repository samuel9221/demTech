import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContentGate from '../components/ui/ContentGate.jsx';
import ProductMedia from '../components/sections/ProductMedia.jsx';
import CtaBand from '../components/sections/CtaBand.jsx';
import { useContent } from '../context/ContentContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

export default function Products() {
  usePageTitle('Products');
  const { products, status } = useContent();
  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>Our products</h1>
          <p className="page-hero__lead">Ready-to-use systems we build and run ourselves, for schools, organisations and everyday users.</p>
        </Container>
      </section>

      {status !== 'ready' && <Section><ContentGate /></Section>}

      {products.map((p, i) => {
        return (
          <Section key={p.slug} id={p.slug} tone={i % 2 === 0 ? 'default' : 'alt'}>
            <article className={`product-row ${i % 2 ? 'product-row--flip' : ''}`} aria-labelledby={`${p.slug}-title`}>
              <div className="product-row__text">
                <Badge status={p.status} />
                <h2 id={`${p.slug}-title`}>{p.name}</h2>
                <p className="product-row__tagline">{p.tagline}</p>
                <p>{p.description[0]}</p>
                <ul className="tag-list" aria-label={`${p.name} highlights`}>
                  {p.features.slice(0, 4).map((f) => <li key={f.title}>{f.title}</li>)}
                </ul>
                <div className="row">
                  <Button to={`/products/${p.slug}`}>See details</Button>
                  {p.href && <Button variant="secondary" href={p.href}>Open {p.name}</Button>}
                </div>
              </div>
              <ProductMedia product={p} />
            </article>
          </Section>
        );
      })}

      <CtaBand title="Want to see a product in action?" text="Request a demo and we will walk you through it." />
    </>
  );
}
