import type { QueryResult, Cell } from '../../types/query';
import { cn } from '../../lib/cn';

/** Formats a cell for display; NULLs get a distinct muted style. */
function renderCell(v: Cell) {
  if (v === null) return <span className="italic text-faint">NULL</span>;
  if (v instanceof Uint8Array) return <span className="text-faint">‹blob›</span>;
  if (typeof v === 'boolean') return v ? '1' : '0';
  return String(v);
}

/**
 * Renders a QueryResult as a scrollable table with a result-count footer,
 * echoing the "rows returned" motif. Handles empty result sets and
 * statement-only results (INSERT/UPDATE) gracefully.
 */
export function ResultsTable({
  result, className, maxHeight = 340,
}: { result: QueryResult; className?: string; maxHeight?: number }) {
  const { columns, rows, rowsAffected, elapsedMs } = result;

  // Non-SELECT statement with no result grid.
  if (columns.length === 0) {
    return (
      <div className={cn('rounded-xl border border-border bg-surface p-4 text-sm', className)}>
        <span className="text-success">✓ Statement executed.</span>{' '}
        {rowsAffected !== undefined && (
          <span className="text-muted">{rowsAffected} row{rowsAffected === 1 ? '' : 's'} affected.</span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden rounded-xl border border-border bg-surface', className)}>
      <div className="overflow-auto" style={{ maxHeight }}>
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-surface-2">
              {columns.map((c, i) => (
                <th
                  key={i}
                  className="whitespace-nowrap border-b border-border px-3 py-2 text-left font-mono text-xs font-semibold text-accent"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-faint">
                  0 rows returned
                </td>
              </tr>
            ) : (
              rows.map((row, ri) => (
                <tr key={ri} className="hover:bg-surface-2/50">
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="whitespace-nowrap border-b border-border/50 px-3 py-1.5 font-mono text-xs tabular-nums text-content"
                    >
                      {renderCell(cell)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface px-3 py-1.5 text-xs text-faint">
        <span>{rows.length} row{rows.length === 1 ? '' : 's'}</span>
        {elapsedMs !== undefined && <span>{elapsedMs.toFixed(1)} ms</span>}
      </div>
    </div>
  );
}
