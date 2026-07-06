import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Terminal, BookMarked,
  Library, Trophy, StickyNote, Settings, CheckCircle2,
} from 'lucide-react';
import { CURRICULUM } from '../../content/curriculum';
import { useProgress } from '../../contexts/ProgressContext';
import { ProgressRing } from '../ui/ProgressRing';
import { cn } from '../../lib/cn';

const primaryNav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/learn', label: 'Curriculum', icon: BookOpen },
  { to: '/playground', label: 'Playground', icon: Terminal },
  { to: '/glossary', label: 'Glossary', icon: BookMarked },
  { to: '/reference', label: 'Reference', icon: Library },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/notes', label: 'Notes', icon: StickyNote },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { isComplete, percent } = useProgress();

  return (
    <nav className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-2 pt-1">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 font-mono text-accent">
          <span className="text-lg font-bold">›</span>
        </div>
        <div className="leading-tight">
          <div className="font-semibold tracking-tight">SQL Mastery</div>
          <div className="text-xs text-faint">Learn by querying</div>
        </div>
      </div>

      {/* Primary nav */}
      <ul className="flex flex-col gap-0.5">
        {primaryNav.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-accent/10 text-accent font-medium'
                    : 'text-muted hover:bg-surface-2 hover:text-content',
                )
              }
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Curriculum progress list */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-faint">
            Modules
          </span>
          <ProgressRing percent={percent} size={28} stroke={3} />
        </div>
        <ul className="flex flex-col gap-0.5">
          {CURRICULUM.map((m) => {
            const done = isComplete(m.slug);
            const path =
              m.kind === 'project'
                ? `/projects/${m.slug === 'data-cleaning' ? 'data-cleaning' : 'eda'}`
                : `/learn/${m.slug}`;
            return (
              <li key={m.slug}>
                <NavLink
                  to={path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors',
                      isActive
                        ? 'bg-surface-2 text-content'
                        : 'text-muted hover:bg-surface-2 hover:text-content',
                    )
                  }
                >
                  <span className="w-5 shrink-0 text-center font-mono text-xs text-faint">
                    {done ? (
                      <CheckCircle2 size={15} className="text-success" />
                    ) : (
                      m.order
                    )}
                  </span>
                  <span className="truncate">{m.title}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
