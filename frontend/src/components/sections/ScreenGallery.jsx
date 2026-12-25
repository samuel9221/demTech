import { useState } from 'react';
import ShapedImage from '../ui/ShapedImage.jsx';

function Shot({ screen }) {
  const [shape, setShape] = useState('tall');
  return (
    <figure className={`shot shot--${shape}`}>
      <a href={screen.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full size: ${screen.caption || screen.alt}`}>
        <ShapedImage src={screen.src} alt={screen.alt} loading="lazy" decoding="async" onShape={setShape} />
      </a>
      {screen.caption && <figcaption>{screen.caption}</figcaption>}
    </figure>
  );
}

// Product screenshots. Tall images are shown cropped from the top; click opens the full image.
export default function ScreenGallery({ screens, productName }) {
  if (!screens.length) {
    return (
      <div className="gallery gallery--placeholder">
        {[1, 2, 3].map((n) => (
          <div key={n} className="shot shot--placeholder" role="img" aria-label={`${productName} screenshot ${n} coming soon`}>
            <span>Screenshot coming soon</span>
          </div>
        ))}
      </div>
    );
  }
  return <div className="gallery">{screens.map((s) => <Shot key={s.src} screen={s} />)}</div>;
}
