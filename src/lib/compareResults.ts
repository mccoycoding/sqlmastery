import type { QueryResult } from '../types/query';

/**
 * Compares two query result sets for equality, ignoring row order by default
 * (since most SQL answers don't require a specific order unless ORDER BY is the
 * point). Used to validate practical quiz challenges against their solution.
 */
export function resultsMatch(a: QueryResult, b: QueryResult, orderMatters = false): boolean {
  if (a.columns.length !== b.columns.length) return false;
  if (a.rows.length !== b.rows.length) return false;

  const norm = (rows: (typeof a.rows)) =>
    rows.map((r) => r.map((c) => (c === null ? '␀' : String(c))).join('\u0001'));

  let ra = norm(a.rows);
  let rb = norm(b.rows);
  if (!orderMatters) {
    ra = [...ra].sort();
    rb = [...rb].sort();
  }
  return ra.every((row, i) => row === rb[i]);
}
