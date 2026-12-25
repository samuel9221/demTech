import { Link } from 'react-router-dom';

export default function Button({ variant = 'primary', size, to, href, className = '', children, ...rest }) {
  const cls = ['btn', variant !== 'primary' && `btn--${variant}`, size && `btn--${size}`, className]
    .filter(Boolean).join(' ');
  if (to) return <Link className={cls} to={to} {...rest}>{children}</Link>;
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a className={cls} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return <button className={cls} type="button" {...rest}>{children}</button>;
}
