import Section from '../ui/Section.jsx';
import Button from '../ui/Button.jsx';
import SignalArcs from '../ui/SignalArcs.jsx';

export default function CtaBand({ title = 'Tell us what you need', text = 'A new system, a training session or a repair. We reply within one working day.' }) {
  return (
    <Section tone="brand" className="cta-band">
      <SignalArcs style={{ width: 'min(28rem, 80vw)', right: '-5rem', top: '-3rem', color: '#fff' }} />
      <div className="cta-band__inner">
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="row">
          <Button variant="light" to="/contact">Contact us</Button>
          <Button variant="outline-light" to="/services">See our services</Button>
        </div>
      </div>
    </Section>
  );
}
