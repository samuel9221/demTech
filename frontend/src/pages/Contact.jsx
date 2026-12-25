import Container from '../components/ui/Container.jsx';
import Section from '../components/ui/Section.jsx';
import SignalArcs from '../components/ui/SignalArcs.jsx';
import ContactForm from '../components/sections/ContactForm.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { useContent } from '../context/ContentContext.jsx';

export default function Contact() {
  usePageTitle('Contact us');
  const { settings } = useContent();
  const { contact } = settings;
  const tel = (contact.phone || '').replace(/\s/g, '');
  const wa = (contact.whatsapp || '').replace(/\D/g, '');
  return (
    <>
      <section className="page-hero">
        <SignalArcs className="page-hero__arcs" />
        <Container>
          <h1>Contact us</h1>
          <p className="page-hero__lead">Tell us what you need. We reply within one working day.</p>
        </Container>
      </section>

      <Section>
        <div className="contact-layout">
          <div><ContactForm /></div>
          <aside className="contact-info" aria-label="Contact details">
            <h2>Reach us directly</h2>
            <dl>
              <div><dt>Phone</dt><dd><a href={`tel:${tel}`}>{contact.phone}</a></dd></div>
              <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">{contact.whatsapp}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
              <div><dt>Visit us</dt><dd>{contact.address}</dd></div>
              <div><dt>Hours</dt><dd>{contact.hours}</dd></div>
            </dl>
            <div className="map-placeholder" role="img" aria-label="Map coming soon"><span>Map coming soon</span></div>
          </aside>
        </div>
      </Section>
    </>
  );
}
