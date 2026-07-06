import { useCallback, useEffect, useState } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import type { QueryResult } from '../types/query';

/**
 * Per-playground controller. Ensures the given schema is loaded, then exposes a
 * simple run/reset lifecycle with result + error state. Each SQLPlayground
 * mounts one of these, so lessons don't touch the DatabaseContext directly.
 */
export function useSqlEngine(schemaId: string, seedSql: string) {
  const db = useDatabase();
  const [result, setResult] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  // Load (or switch to) this playground's schema when it mounts / changes.
  useEffect(() => {
    void db.loadSchema(schemaId, seedSql);
  }, [db, schemaId, seedSql]);

  const isActive = db.activeSchemaId === schemaId && db.ready;

  const run = useCallback(
    (sql: string) => {
      if (!isActive) return;
      setRunning(true);
      const outcome = db.run(sql);
      if (outcome.ok) {
        setResult(outcome.result);
        setError(null);
      } else {
        setError(outcome.error);
        setResult(null);
      }
      setRunning(false);
    },
    [db, isActive],
  );

  const reset = useCallback(async () => {
    await db.reset();
    setResult(null);
    setError(null);
  }, [db]);

  const clearOutput = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    /** DB ready for this schema. */
    ready: isActive,
    /** WASM/schema still initializing. */
    loading: db.loading || !isActive,
    running,
    result,
    error,
    run,
    reset,
    clearOutput,
  };
}
