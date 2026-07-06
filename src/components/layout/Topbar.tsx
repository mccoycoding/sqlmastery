import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, Flame } from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { useTheme } from '../../contexts/ThemeContext';
import { useEngagement } from '../../contexts/EngagementContext';
import { Button } from '../ui/Button';

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  const { currentStreak } = useEngagement();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-canvas/80 px-4 backdrop-blur-md">
      <button
        onClick={onMenu}
        className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-content lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>

      <div className="min-w-0 flex-1 overflow-hidden">
        <Breadcrumbs />
      </div>

      {/* Learning streak (consecutive days of activity) */}
      <Link
        to="/achievements"
        className="hidden items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm transition-colors hover:border-accent/40 hover:bg-surface-2 sm:flex"
        title="Your learning streak — view achievements"
      >
        <Flame size={15} className={currentStreak > 0 ? 'text-warning' : 'text-faint'} />
        <span className="font-medium">{currentStreak}</span>
        <span className="text-faint">day streak</span>
      </Link>

      <Button
        variant="ghost"
        size="sm"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        className="w-9 px-0"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </Button>
    </header>
  );
}
