import { statusLabel } from '../../data/site.js';

export default function Badge({ status, children }) {
  return <span className={`badge ${status ? `badge--${status}` : ''}`}>{children ?? statusLabel[status]}</span>;
}
