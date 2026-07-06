import { useMemo, useRef, useState } from 'react';
import { Download, Search as SearchIcon } from 'lucide-react';
import { REFERENCE, REFERENCE_COUNT } from '../content/reference';
import { SearchInput, Button, CodeBlock } from '../components/ui';
import { cn } from '../lib/cn';
import { useSearchHotkey } from '../hooks/useSearchHotkey';

/**
 * SQL command reference grouped by category, with search and a downloadable
 * Markdown cheat sheet generated client-side from the same data.
 */
export default function Reference() {
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  useSearchHotkey(searchRef);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REFERENCE;
    return REFERENCE.map((cat) => ({
      ...cat,
      commands: cat.commands.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.syntax.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q),
      ),
    })).filter((cat) => cat.commands.length > 0);
  }, [query]);

  const matchCount = filtered.reduce((n, c) => n + c.commands.length, 0);

  const downloadCheatSheet = () => {
    const lines: string[] = ['# SQL Mastery — Command Cheat Sheet', ''];
    for (const cat of REFERENCE) {
      lines.push(`## ${cat.category}`, '', `_${cat.blurb}_`, '');
      for (const cmd of cat.commands) {
        lines.push(`### ${cmd.name}`);
        lines.push('```sql', cmd.syntax, '```');
        lines.push(cmd.description);
        lines.push(`Example: \`${cmd.example}\``, '');
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sql-cheat-sheet.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-sm text-accent">-- reference</p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">SQL Reference</h1>
            <p className="mt-1 max-w-2xl text-muted">
              A quick-reference for {REFERENCE_COUNT} SQL commands, grouped by purpose.
              Search for anything, or download the whole thing as a cheat sheet.
            </p>
          </div>
          <Button variant="secondary" onClick={downloadCheatSheet}>
            <Download size={16} /> Cheat sheet
          </Button>
        </div>
        <div className="query-rule w-24 rounded-full" />
      </header>

      <SearchInput value={query} onChange={setQuery} placeholder="Search commands, syntax, descriptions…" autoFocus inputRef={searchRef} />

      {query && (
        <p className="text-sm text-faint">
          {matchCount} {matchCount === 1 ? 'command' : 'commands'} match “{query}”
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <SearchIcon className="mx-auto mb-3 text-faint" size={28} />
          <p className="text-muted">No commands match “{query}”.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {filtered.map((cat) => (
            <section key={cat.category} className="space-y-3">
              <div>
                <h2 className="text-lg font-semibold text-content">{cat.category}</h2>
                <p className="text-sm text-muted">{cat.blurb}</p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-border">
                {cat.commands.map((cmd, i) => (
                  <div
                    key={cmd.name}
                    className={cn(
                      'grid gap-3 p-4 sm:grid-cols-[160px_1fr]',
                      i > 0 && 'border-t border-border',
                    )}
                  >
                    <div className="space-y-1">
                      <div className="font-mono text-sm font-semibold text-accent">{cmd.name}</div>
                      <div className="text-sm text-muted">{cmd.description}</div>
                    </div>
                    <div className="min-w-0 space-y-2">
                      <code className="block break-words rounded-lg bg-surface-2 px-3 py-1.5 font-mono text-xs text-content/90">
                        {cmd.syntax}
                      </code>
                      <CodeBlock code={cmd.example} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
