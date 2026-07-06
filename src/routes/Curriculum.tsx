import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { CURRICULUM } from '../content/curriculum';
import { useProgress } from '../contexts/ProgressContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { cn } from '../lib/cn';

const diffTone = { beginner: 'success', intermediate: 'warning', advanced: 'danger' } as const;

export default function Curriculum() {
  const { isComplete } = useProgress();
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Curriculum</h1>
        <p className="max-w-2xl text-muted">
          A structured path from fundamentals to real analytics work. Complete
          modules in order, or jump to whatever you need to refresh.
        </p>
        <div className="query-rule w-24 rounded-full" />
      </div>

      <ol className="space-y-3">
        {CURRICULUM.map((m) => {
          const done = isComplete(m.slug);
          const path = m.kind === 'project' ? `/projects/${m.slug}` : `/learn/${m.slug}`;
          return (
            <li key={m.slug}>
              <Link to={path}>
                <Card interactive className="flex items-center gap-4 p-4">
                  <span className={cn(
                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl font-mono',
                    done ? 'bg-success/15 text-success' : 'bg-surface-2 text-muted',
                  )}>
                    {done ? <CheckCircle2 size={18} /> : m.order}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-medium">{m.title}</h3>
                      {m.kind === 'project' && <Badge tone="accent">Project</Badge>}
                    </div>
                    <p className="truncate text-sm text-muted">{m.blurb}</p>
                  </div>
                  <div className="hidden shrink-0 items-center gap-2 sm:flex">
                    <span className="text-sm text-faint">~{m.estMinutes}m</span>
                    <Badge tone={diffTone[m.difficulty]} className="capitalize">
                      {m.difficulty}
                    </Badge>
                  </div>
                </Card>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
