import { useState } from 'react';
import ShapedImage from '../ui/ShapedImage.jsx';

export default function ProductMedia({ product }) {
  const [shape, setShape] = useState('tall');
  const shot = product.screens[0];
  return (
    <div className={`product-row__media ${shot && shape === 'narrow' ? 'product-row__media--narrow' : ''}`}>
      {shot ? (
        <ShapedImage src={shot.src} alt={shot.alt} loading="lazy" decoding="async" onShape={setShape} />
      ) : (
        <div className="shot shot--placeholder" role="img" aria-label={`${product.name} screenshot coming soon`}><span>Screenshot coming soon</span></div>
      )}
    </div>
  );
}
