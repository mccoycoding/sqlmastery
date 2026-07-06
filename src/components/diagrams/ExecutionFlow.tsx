import { cn } from '../../lib/cn';

/**
 * Horizontal (or vertical on mobile) pipeline showing SQL's logical clause
 * execution order — the thing beginners most often get wrong. Each step can be
 * marked active to teach "where does WHERE run vs HAVING".
 */
const DEFAULT_STEPS = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'];

export function ExecutionFlow({
  steps = DEFAULT_STEPS, activeStep, className,
}: {
  steps?: string[];
  activeStep?: string;
  className?: string;
}) {
  return (
    <ol className={cn('flex flex-wrap items-center gap-2', className)} aria-label="SQL execution order">
      {steps.map((s, i) => {
        const active = s === activeStep;
        return (
          <li key={s} className="flex items-center gap-2">
            <span
              className={cn(
                'rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                active
                  ? 'border-accent bg-accent/15 text-accent shadow-glow'
                  : 'border-border bg-surface text-muted',
              )}
            >
              {s}
            </span>
            {i < steps.length - 1 && <span className="text-faint" aria-hidden>→</span>}
          </li>
        );
      })}
    </ol>
  );
}
