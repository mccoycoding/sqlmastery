import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Trophy, CheckCircle2, Clock } from 'lucide-react';
import { CURRICULUM, TOTAL_MODULES } from '../content/curriculum';
import { useProgress } from '../contexts/ProgressContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ProgressRing } from '../components/ui/ProgressRing';
import { cn } from '../lib/cn';

const diffTone = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'danger',
} as const;

export default function Dashboard() {
  const { isComplete, percent, completedCount } = useProgress();

  // "Continue" = first not-yet-completed module.
  const next = CURRICULUM.find((m) => !isComplete(m.slug)) ?? CURRICULUM[0];
  const nextPath =
    next.kind === 'project' ? `/projects/${next.slug}` : `/learn/${next.slug}`;

  const stats = [
    { label: 'Lessons done', value: `${completedCount}/${TOTAL_MODULES}`, icon: CheckCircle2 },
    { label: 'Day streak', value: '0', icon: Flame },
    { label: 'Badges', value: '0', icon: Trophy },
  ];

  return (
    <div className="space-y-8">
      {/* Hero — the "input → run → rows" motif as a live-feeling prompt */}
      <section className="space-y-3">
        <p className="font-mono text-sm text-accent">-- welcome back</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Learn SQL by writing SQL.
        </h1>
        <p className="max-w-2xl text-muted">
          Eighteen modules from your first <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-accent">SELECT</code> to
          window functions and two full analytics projects — every query runs
          right here in your browser.
        </p>
      </section>

      {/* Continue card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <ProgressRing percent={percent} size={52} stroke={4} />
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-faint">
                {completedCount === 0 ? 'Start here' : 'Continue learning'}
              </div>
              <div className="mt-0.5 text-lg font-semibold">{next.title}</div>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted">
                <Clock size={14} /> ~{next.estMinutes} min
                <Badge tone={diffTone[next.difficulty]} className="ml-1 capitalize">
                  {next.difficulty}
                </Badge>
              </div>
            </div>
          </div>
          <Link to={nextPath}>
            <Button size="lg">
              {completedCount === 0 ? 'Begin' : 'Resume'} <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </Card>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-4 p-5">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
              <s.icon size={20} />
            </div>
            <div>
              <div className="text-2xl font-semibold tabular-nums">{s.value}</div>
              <div className="text-sm text-muted">{s.label}</div>
            </div>
          </Card>
        ))}
      </section>

      {/* Module grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">All modules</h2>
          <Link to="/learn" className="text-sm text-accent hover:underline">
            View curriculum
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM.map((m, i) => {
            const done = isComplete(m.slug);
            const path =
              m.kind === 'project' ? `/projects/${m.slug}` : `/learn/${m.slug}`;
            return (
              <motion.div
                key={m.slug}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02, duration: 0.25 }}
              >
                <Link to={path}>
                  <Card interactive className="h-full p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={cn(
                          'grid h-8 w-8 place-items-center rounded-lg font-mono text-sm',
                          done
                            ? 'bg-success/15 text-success'
                            : 'bg-surface-2 text-muted',
                        )}
                      >
                        {done ? <CheckCircle2 size={16} /> : m.order}
                      </span>
                      {m.kind === 'project' && <Badge tone="accent">Project</Badge>}
                    </div>
                    <h3 className="font-medium leading-snug">{m.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted">
                      {m.blurb}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Badge tone={diffTone[m.difficulty]} className="capitalize">
                        {m.difficulty}
                      </Badge>
                      {m.engine === 'mysql-readonly' && (
                        <Badge tone="neutral">MySQL walkthrough</Badge>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
