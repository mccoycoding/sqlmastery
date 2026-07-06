import type { ReactNode } from 'react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

/** Temporary scaffold page. Real pages replace these in later phases. */
export function PagePlaceholder({
  title,
  description,
  phase,
  children,
}: {
  title: string;
  description: string;
  phase: string;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <Badge tone="accent">{phase}</Badge>
        </div>
        <p className="max-w-2xl text-muted">{description}</p>
        <div className="query-rule w-24 rounded-full" />
      </div>
      {children}
      <Card className="p-6 text-sm text-faint">
        This screen is scaffolded. Its full implementation arrives in a later
        build phase.
      </Card>
    </div>
  );
}
