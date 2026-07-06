import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked } from 'lucide-react';
import { GLOSSARY } from '../content/glossary';
import { SearchInput, Badge, CodeBlock } from '../components/ui';
import { cn } from '../lib/cn';
import { useSearchHotkey } from '../hooks/useSearchHotkey';

/** Searchable, tag-filterable SQL glossary. Pure renderer over GLOSSARY data. */
export default function Glossary() {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useSearchHotkey(searchRef);

  const allTags = useMemo(
    () => Array.from(new Set(GLOSSARY.flatMap((e) => e.tags))).sort(),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((e) => {
      const matchesTag = !activeTag || e.tags.includes(activeTag);
      const matchesQuery =
        !q ||
        e.term.toLowerCase().includes(q) ||
        e.definition.toLowerCase().includes(q);
      return matchesTag && matchesQuery;
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [query, activeTag]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-sm text-accent">-- reference</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Glossary</h1>
        <p className="max-w-2xl text-muted">
          Plain-language definitions of the SQL terms used throughout the course.
          Search or filter by topic, and jump to the lesson that covers each one.
        </p>
        <div className="query-rule w-24 rounded-full" />
      </header>

      <div className="space-y-4">
        <SearchInput value={query} onChange={setQuery} placeholder="Search terms and definitions…" autoFocus inputRef={searchRef} />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTag(null)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-colors',
              !activeTag ? 'bg-accent text-[rgb(var(--accent-contrast))]' : 'bg-surface-2 text-muted hover:text-content',
            )}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag === activeTag ? null : tag)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors',
                tag === activeTag ? 'bg-accent text-[rgb(var(--accent-contrast))]' : 'bg-surface-2 text-muted hover:text-content',
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-faint">
        {filtered.length} {filtered.length === 1 ? 'term' : 'terms'}
        {activeTag && <> tagged <span className="text-accent">{activeTag}</span></>}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <BookMarked className="mx-auto mb-3 text-faint" size={28} />
          <p className="text-muted">No terms match “{query}”.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((entry) => (
            <div key={entry.term} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-content">{entry.term}</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted">{entry.definition}</p>
              {entry.example && (
                <div className="mt-1">
                  <CodeBlock code={entry.example} />
                </div>
              )}
              <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {entry.tags.map((t) => (
                    <Badge key={t} tone="neutral" className="capitalize">{t}</Badge>
                  ))}
                </div>
                {entry.lesson && (
                  <Link
                    to={`/learn/${entry.lesson}`}
                    className="flex shrink-0 items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    Learn <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
