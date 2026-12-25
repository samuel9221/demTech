import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import Icon from '../ui/Icon.jsx';

export default function ProductCard({ product }) {
  const linkProps = product.href ? { href: product.href } : { to: '/products' };
  return (
    <Card feature {...linkProps}>
      <Badge status={product.status} />
      <h3>{product.name}</h3>
      <p>{product.tagline}</p>
      <span className="card__more">
        {product.href ? `Open ${product.name}` : 'Learn more'} <Icon name="arrow" size={18} />
      </span>
    </Card>
  );
}
