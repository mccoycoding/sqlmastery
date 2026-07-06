import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getModule } from '../../content/curriculum';

/** Derives a human breadcrumb trail from the current path. */
const LABELS: Record<string, string> = {
  learn: 'Curriculum',
  projects: 'Projects',
  playground: 'Playground',
  glossary: 'Glossary',
  reference: 'Reference',
  achievements: 'Achievements',
  notes: 'Notes',
  settings: 'Settings',
  'data-cleaning': 'Data Cleaning Project',
  eda: 'Exploratory Data Analysis',
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  const crumbs = segments.map((seg, i) => {
    const to = '/' + segments.slice(0, i + 1).join('/');
    const label = getModule(seg)?.title ?? LABELS[seg] ?? seg;
    return { to, label };
  });

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      <Link to="/" className="text-muted transition-colors hover:text-content">
        Home
      </Link>
      {crumbs.map((c, i) => (
        <span key={c.to} className="flex items-center gap-1">
          <ChevronRight size={14} className="text-faint" />
          {i === crumbs.length - 1 ? (
            <span className="font-medium text-content">{c.label}</span>
          ) : (
            <Link
              to={c.to}
              className="text-muted transition-colors hover:text-content"
            >
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
