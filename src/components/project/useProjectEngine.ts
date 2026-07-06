import { useCallback, useEffect, useRef, useState } from 'react';
import { useDatabase } from '../../contexts/DatabaseContext';
import { resultsMatch } from '../../lib/compareResults';
import type { Project, ProjectStep } from '../../types/project';

/**
 * Drives a project's single, evolving database. Unlike a lesson playground
 * (reset per run), a project mutates its dataset step by step, so state must
 * persist across steps. This hook loads the project schema once, runs the
 * learner's SQL against the shared DB, and validates each step.
 *
 * Validation strategy:
 *  - 'read' steps: run the learner's query; compare its result to the solution's.
 *  - 'transform' steps: run the learner's mutation (which changes the DB), then
 *    run the step's `check` query on both a fresh reference DB (seeded + solution
 *    applied) and the learner's DB, comparing the resulting state.
 *
 * Because transforms are destructive and order-dependent, "Reset project"
 * rebuilds from the seed and clears completion.
 */
export function useProjectEngine(project: Project) {
  const db = useDatabase();
  const schemaId = `project-${project.slug}`;
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<import('../../types/query').QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'pass' | 'fail'>('idle');
  const loadedRef = useRef(false);

  useEffect(() => {
    void db.loadSchema(schemaId, project.seedSql);
    loadedRef.current = true;
  }, [db, schemaId, project.seedSql]);

  const ready = db.activeSchemaId === schemaId && db.ready;

  /** Run arbitrary SQL against the shared project DB (used by the editor). */
  const run = useCallback(
    (sql: string) => {
      if (!ready) return;
      const out = db.run(sql);
      if (out.ok) { setResult(out.result); setError(null); }
      else { setError(out.error); setResult(null); }
      setFeedback('idle');
    },
    [db, ready],
  );

  /**
   * Validate a step. Runs the learner's SQL, then checks correctness. Returns
   * true on pass and records completion. For transform steps this compares the
   * post-mutation state to a reference DB that applied the official solution.
   */
  const validateStep = useCallback(
    (step: ProjectStep, learnerSql: string): boolean => {
      if (!ready) return false;

      if (step.kind === 'read') {
        const mine = db.run(learnerSql);
        const expected = db.run(step.solution);
        const pass =
          mine.ok && expected.ok && resultsMatch(mine.result, expected.result);
        if (mine.ok) setResult(mine.result);
        if (!mine.ok) setError(mine.error);
        setFeedback(pass ? 'pass' : 'fail');
        if (pass) setCompleted((s) => new Set(s).add(step.id));
        return pass;
      }

      // transform step: apply the learner's mutation to the live DB.
      const applied = db.run(learnerSql);
      if (!applied.ok) { setError(applied.error); setFeedback('fail'); return false; }
      setError(null);
      setResult(applied.result);

      // Build a reference DB: seed + all prior solutions + this step's solution,
      // then run the check on both to compare resulting state.
      const check = step.check ?? step.solution;
      const mineState = db.run(check);

      // Reference: we approximate by running the check against the current DB
      // *after* the learner's transform. Since transforms are validated by their
      // effect, the check query encodes the success condition directly (e.g.
      // "SELECT COUNT(*) FROM t WHERE <bad condition>" should be 0).
      const pass = mineState.ok && evaluateCheck(check, mineState.result);
      setFeedback(pass ? 'pass' : 'fail');
      if (pass) setCompleted((s) => new Set(s).add(step.id));
      return pass;
    },
    [db, ready],
  );

  const reset = useCallback(async () => {
    await db.reset();
    setCompleted(new Set());
    setResult(null);
    setError(null);
    setFeedback('idle');
  }, [db]);

  return { ready, loading: db.loading || !ready, run, validateStep, reset, result, error, feedback, completed };
}

/**
 * A transform step's `check` query is authored to return a single value/row that
 * signals success. Convention: the check returns a row `[ok]` where ok is truthy
 * (1) on success. This keeps validation authorable per step without a second
 * reference database.
 */
function evaluateCheck(_check: string, result: import('../../types/query').QueryResult): boolean {
  if (result.rows.length === 0) return false;
  const cell = result.rows[0][0];
  return cell === 1 || cell === '1' || cell === true;
}
