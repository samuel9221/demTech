import { useEffect, useState } from 'react';
import { useContent } from '../../context/ContentContext.jsx';
import Button from './Button.jsx';

// Shows children once content has loaded; otherwise a loading or retry message.
export default function ContentGate({ children }) {
  const { status, error, reload } = useContent();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (status !== 'loading') { setSlow(false); return undefined; }
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [status]);

  if (status === 'loading') {
    return (
      <div className="gate" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p>{slow ? 'The server is waking up. This can take up to a minute the first time.' : 'Loading…'}</p>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="gate gate--error" role="alert">
        <p><strong>We could not load this content.</strong> {error} Check your connection and try again.</p>
        <Button onClick={reload}>Try again</Button>
      </div>
    );
  }
  return children ?? null;
}
