import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <Section>
      <h1>Page not found</h1>
      <p>The page you asked for does not exist or has moved.</p>
      <Button to="/">Back to home</Button>
    </Section>
  );
}
