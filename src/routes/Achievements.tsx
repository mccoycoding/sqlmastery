import * as Icons from 'lucide-react';
import { Flame, Trophy, Lock } from 'lucide-react';
import { useEngagement } from '../contexts/EngagementContext';
import { useProgress } from '../contexts/ProgressContext';
import { ProgressRing, Badge } from '../components/ui';
import { cn } from '../lib/cn';

/** Achievements + streak dashboard. Earned badges are derived from progress. */
export default function Achievements() {
  const { achievements, earnedCount, totalAchievements, currentStreak, bestStreak } = useEngagement();
  const { completedCount, percent } = useProgress();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-sm text-accent">-- your progress</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Achievements</h1>
        <p className="max-w-2xl text-muted">
          Badges you earn as you work through the course, plus your learning streak.
        </p>
        <div className="query-rule w-24 rounded-full" />
      </header>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5">
          <ProgressRing percent={percent} size={56} />
          <div>
            <div className="text-2xl font-semibold">{completedCount}</div>
            <div className="text-sm text-muted">modules complete</div>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5">
          <div className={cn('grid h-14 w-14 place-items-center rounded-full', currentStreak > 0 ? 'bg-warning/15' : 'bg-surface-2')}>
            <Flame size={26} className={currentStreak > 0 ? 'text-warning' : 'text-faint'} />
          </div>
          <div>
            <div className="text-2xl font-semibold">{currentStreak}</div>
            <div className="text-sm text-muted">day streak {bestStreak > 0 && <span className="text-faint">· best {bestStreak}</span>}</div>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-accent/15">
            <Trophy size={26} className="text-accent" />
          </div>
          <div>
            <div className="text-2xl font-semibold">{earnedCount}<span className="text-lg text-faint">/{totalAchievements}</span></div>
            <div className="text-sm text-muted">badges earned</div>
          </div>
        </div>
      </div>

      {/* Badge grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const Icon = (Icons as Record<string, any>)[a.icon] ?? Icons.Award;
          return (
            <div
              key={a.id}
              className={cn(
                'relative flex gap-4 rounded-2xl border p-5 transition-colors',
                a.isEarned
                  ? 'border-accent/40 bg-accent/[0.04]'
                  : 'border-border bg-surface',
              )}
            >
              <div className={cn(
                'grid h-12 w-12 shrink-0 place-items-center rounded-xl',
                a.isEarned ? 'bg-accent/15 text-accent' : 'bg-surface-2 text-faint',
              )}>
                {a.isEarned ? <Icon size={22} /> : <Lock size={18} />}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className={cn('font-semibold', !a.isEarned && 'text-muted')}>{a.title}</h3>
                  {a.isEarned && <Badge tone="success">earned</Badge>}
                </div>
                <p className="text-sm text-muted">{a.description}</p>
                {!a.isEarned && a.fraction > 0 && a.fraction < 1 && (
                  <div className="pt-1">
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-accent/60" style={{ width: `${Math.round(a.fraction * 100)}%` }} />
                    </div>
                    <div className="mt-1 text-xs text-faint">{Math.round(a.fraction * 100)}%</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
