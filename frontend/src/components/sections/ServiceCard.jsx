import Card from '../ui/Card.jsx';
import Icon from '../ui/Icon.jsx';

export default function ServiceCard({ service }) {
  return (
    <Card to="/services">
      <span className="card__icon"><Icon name={service.icon} /></span>
      <h3>{service.title}</h3>
      <p>{service.summary}</p>
    </Card>
  );
}
