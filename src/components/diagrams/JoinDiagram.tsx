import { cn } from '../../lib/cn';

type JoinType = 'inner' | 'left' | 'right' | 'full' | 'cross';

/** Which regions of the two-circle Venn are "kept" for each join. */
const highlight: Record<JoinType, { left: boolean; overlap: boolean; right: boolean }> = {
  inner: { left: false, overlap: true, right: false },
  left:  { left: true,  overlap: true, right: false },
  right: { left: false, overlap: true, right: true },
  full:  { left: true,  overlap: true, right: true },
  cross: { left: true,  overlap: true, right: true },
};

const labels: Record<JoinType, string> = {
  inner: 'INNER JOIN', left: 'LEFT JOIN', right: 'RIGHT JOIN',
  full: 'FULL OUTER JOIN', cross: 'CROSS JOIN',
};

/**
 * Venn-style illustration of a join. Kept regions fill with the accent; dropped
 * regions stay faint — making "which rows survive" visually obvious.
 */
export function JoinDiagram({
  type, leftLabel = 'A', rightLabel = 'B', className,
}: {
  type: JoinType;
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
}) {
  const h = highlight[type];
  const kept = 'rgb(var(--accent) / 0.35)';
  const kept2 = 'rgb(var(--accent) / 0.55)';
  const dropped = 'rgb(var(--surface-2))';
  const stroke = 'rgb(var(--border-strong))';

  return (
    <figure className={cn('flex flex-col items-center gap-2', className)}>
      <svg viewBox="0 0 220 130" className="w-full max-w-[280px]" role="img" aria-label={`${labels[type]} diagram`}>
        <defs>
          {/* Clip so the overlap can be filled independently of each circle. */}
          <clipPath id={`clip-left-${type}`}><circle cx="85" cy="65" r="45" /></clipPath>
          <clipPath id={`clip-right-${type}`}><circle cx="135" cy="65" r="45" /></clipPath>
        </defs>

        {/* Left-only region */}
        <circle cx="85" cy="65" r="45" fill={h.left ? kept : dropped} stroke={stroke} strokeWidth="1.5" />
        {/* Right-only region */}
        <circle cx="135" cy="65" r="45" fill={h.right ? kept : dropped} stroke={stroke} strokeWidth="1.5" />
        {/* Overlap: draw right circle clipped to left circle */}
        <g clipPath={`url(#clip-left-${type})`}>
          <circle cx="135" cy="65" r="45" fill={h.overlap ? kept2 : dropped} />
        </g>
        {/* Re-stroke outlines on top */}
        <circle cx="85" cy="65" r="45" fill="none" stroke={stroke} strokeWidth="1.5" />
        <circle cx="135" cy="65" r="45" fill="none" stroke={stroke} strokeWidth="1.5" />

        <text x="62" y="30" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="600" fill="rgb(var(--content))">{leftLabel}</text>
        <text x="150" y="30" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="600" fill="rgb(var(--content))">{rightLabel}</text>
      </svg>
      <figcaption className="font-mono text-xs font-medium text-accent">{labels[type]}</figcaption>
    </figure>
  );
}
