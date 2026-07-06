/** Shape returned by the SQL engine (Phase 4) and consumed by ResultsTable.
 *  Kept engine-agnostic so a future backend query API can reuse it. */
export type Cell = string | number | boolean | null | Uint8Array;

export interface QueryResult {
  columns: string[];
  rows: Cell[][];
  /** Rows affected for non-SELECT statements (INSERT/UPDATE/DELETE). */
  rowsAffected?: number;
  /** Wall-clock execution time in ms, for the "N rows in Xms" footer. */
  elapsedMs?: number;
}

export interface QueryError {
  message: string;
}
