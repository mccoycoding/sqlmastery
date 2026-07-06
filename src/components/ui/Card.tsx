import type { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export function Card({
  className,
  interactive,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-surface shadow-soft',
        interactive &&
          'transition-all hover:border-accent/40 hover:-translate-y-0.5 cursor-pointer',
        className,
      )}
      {...rest}
    />
  );
}
