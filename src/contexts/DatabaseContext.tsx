import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef,
  useState, type ReactNode,
} from 'react';
import { SqlEngine } from '../lib/sql/engine';
import type { QueryResult } from '../types/query';

/**
 * Outcome of a run: either a normalized result or an error message. Using a
 * discriminated union keeps call sites honest — they must handle both cases.
 */
export type RunOutcome =
  | { ok: true; result: QueryResult }
  | { ok: false; error: string };

interface DatabaseCtx {
  /** WASM runtime + a schema are loaded and queries can run. */
  ready: boolean;
  /** WASM is still initializing or a schema is loading. */
  loading: boolean;
  /** Ensures the given schema is active (id-keyed to skip redundant reloads). */
  loadSchema: (schemaId: string, seedSql: string) => Promise<void>;
  /** Runs SQL against the active DB. Never throws — returns a RunOutcome. */
  run: (sql: string) => RunOutcome;
  /** Rebuilds the active schema from its seed, discarding edits. */
  reset: () => Promise<void>;
  /** The id of the currently loaded schema, if any. */
  activeSchemaId: string | null;
}

const Ctx = createContext<DatabaseCtx | null>(null);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  // One engine for the whole app lifetime; the DB inside it is swapped per lesson.
  const engineRef = useRef<SqlEngine>(new SqlEngine());
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeSchemaId, setActiveSchemaId] = useState<string | null>(null);

  // Free WASM memory if the whole app tears down.
  useEffect(() => {
    const engine = engineRef.current;
    return () => engine.dispose();
  }, []);

  const loadSchema = useCallback(
    async (schemaId: string, seedSql: string) => {
      // Skip if this schema is already the active one (cheap re-mounts).
      if (schemaId === activeSchemaId && engineRef.current.ready) return;
      setLoading(true);
      setReady(false);
      try {
        await engineRef.current.loadSchema(seedSql);
        setActiveSchemaId(schemaId);
        setReady(true);
      } finally {
        setLoading(false);
      }
    },
    [activeSchemaId],
  );

  const run = useCallback((sql: string): RunOutcome => {
    try {
      return { ok: true, result: engineRef.current.exec(sql) };
    } catch (e) {
      // sql.js throws Error with the SQLite message; surface it verbatim so the
      // learner sees the real diagnostic (e.g. "no such column: naem").
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }, []);

  const reset = useCallback(async () => {
    setLoading(true);
    try {
      await engineRef.current.reset();
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo<DatabaseCtx>(
    () => ({ ready, loading, loadSchema, run, reset, activeSchemaId }),
    [ready, loading, loadSchema, run, reset, activeSchemaId],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDatabase() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDatabase must be used within DatabaseProvider');
  return ctx;
}
