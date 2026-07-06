import { cn } from '../../lib/cn';

interface Column { name: string; isKey?: boolean; isForeign?: boolean; }

/**
 * Renders a database table visually — name header, key badges, and optional
 * sample rows. Used to show schema and to anchor join/relationship diagrams.
 * Pure HTML/CSS (no SVG needed) so it stays crisp and copy-selectable.
 */
export function TableDiagram({
  name, columns, rows, highlightColumn, className,
}: {
  name: string;
  columns: Column[];
  rows?: (string | number)[][];
  highlightColumn?: string;
  className?: string;
}) {
  return (
    <div className={cn('inline-block overflow-hidden rounded-xl border border-border-strong bg-surface text-sm shadow-soft', className)}>
      <div className="border-b border-border-strong bg-surface-2 px-3 py-1.5 font-mono text-xs font-semibold text-accent">
        {name}
      </div>
      <table className="border-collapse">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.name}
                className={cn(
                  'whitespace-nowrap border-b border-border px-3 py-1.5 text-left font-mono text-xs',
                  c.name === highlightColumn ? 'bg-accent/10 text-accent' : 'text-muted',
                )}
              >
                <span className="flex items-center gap-1">
                  {c.isKey && <span title="Primary key" className="text-warning">🔑</span>}
                  {c.isForeign && <span title="Foreign key" className="text-accent">↗</span>}
                  {c.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {rows && (
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="hover:bg-surface-2/40">
                {r.map((cell, ci) => (
                  <td
                    key={ci}
                    className={cn(
                      'whitespace-nowrap border-b border-border/40 px-3 py-1 font-mono text-xs tabular-nums',
                      columns[ci]?.name === highlightColumn ? 'bg-accent/5 text-accent' : 'text-content',
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        )}
      </table>
    </div>
  );
}
