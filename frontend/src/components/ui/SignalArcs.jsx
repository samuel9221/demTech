// Concentric arcs echoing the signal motif in the DeMenta logo. Decorative only.
// `draw` plays a one-time line-drawing animation (skipped when reduced motion is on).
export default function SignalArcs({ className = '', style, draw = false }) {
  const p = draw ? { pathLength: 1 } : {};
  return (
    <svg className={`arcs ${draw ? 'arcs--draw' : ''} ${className}`} style={style} viewBox="0 0 400 400" fill="none"
      stroke="currentColor" strokeWidth="14" strokeLinecap="round" aria-hidden="true" focusable="false">
      <path d="M40 300a240 240 0 0 1 320 0" {...p} />
      <path d="M95 300a165 165 0 0 1 210 0" {...p} />
      <path d="M150 300a90 90 0 0 1 100 0" {...p} />
      <circle cx="200" cy="330" r="18" fill="currentColor" stroke="none" />
    </svg>
  );
}
