import { useId } from 'react';

export default function Field({ label, as = 'input', hint, error, className = '', children, ...rest }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  const props = { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, ...rest };
  let control;
  if (as === 'textarea') control = <textarea {...props} />;
  else if (as === 'select') control = <select {...props}>{children}</select>;
  else control = <input {...props} />;
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {hint && <span className="field__hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field__error" id={`${id}-err`} role="alert">{error}</span>}
    </div>
  );
}
