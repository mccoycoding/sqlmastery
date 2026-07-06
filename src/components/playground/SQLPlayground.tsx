import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, RotateCcw, Lightbulb, Table2, AlertCircle, Loader2 } from 'lucide-react';
import { SqlEditor } from './SqlEditor';
import { SchemaPanel } from './SchemaPanel';
import { useSqlEngine } from '../../hooks/useSqlEngine';
import { ResultsTable } from '../ui/ResultsTable';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { CodeBlock } from '../ui/CodeBlock';
import type { PlaygroundConfig } from '../../types/playground';
import { cn } from '../../lib/cn';

/**
 * The interactive SQL surface reused across lessons, exercises, and projects.
 * Editor + toolbar (Run / Reset / Solution / Schema) + results/error output.
 *
 * Everything is driven by PlaygroundConfig, so a lesson and a project mount the
 * same component with different data — no duplicated logic.
 */
export function SQLPlayground({
  config, minEditorHeight = 200, className, onQueryChange, onRunResult,
}: {
  config: PlaygroundConfig;
  minEditorHeight?: number;
  className?: string;
  /** Observe the current editor text (for external validation). */
  onQueryChange?: (query: string) => void;
  /** Fired after each run with the outcome (for quiz challenge checking). */
  onRunResult?: (query: string) => void;
}) {
  const { schemaId, seedSql, starterQuery = '', solution, tables } = config;
  const engine = useSqlEngine(schemaId, seedSql);
  const [query, setQuery] = useState(starterQuery);
  const [showSolution, setShowSolution] = useState(false);
  const [showSchema, setShowSchema] = useState(false);

  // If the lesson/exercise changes its starter query, refresh the editor.
  useEffect(() => setQuery(starterQuery), [starterQuery, schemaId]);

  // Surface the current query to external observers (e.g. quiz validation).
  useEffect(() => onQueryChange?.(query), [query, onQueryChange]);

  const handleRun = () => {
    engine.run(query);
    onRunResult?.(query);
  };
  const handleReset = async () => {
    await engine.reset();
    setQuery(starterQuery);
  };
  const loadSolution = () => {
    if (solution) setQuery(solution);
    setShowSolution(false);
  };

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-surface', className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-2/50 px-3 py-2">
        <Button size="sm" onClick={handleRun} disabled={!engine.ready || engine.running}>
          {engine.running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
          Run
          <kbd className="ml-1 hidden rounded bg-black/20 px-1 text-[10px] opacity-70 sm:inline">⌘↵</kbd>
        </Button>
        <Button size="sm" variant="secondary" onClick={handleReset} disabled={engine.loading}>
          <RotateCcw size={15} /> Reset
        </Button>
        {tables && tables.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => setShowSchema(true)}>
            <Table2 size={15} /> Schema
          </Button>
        )}
        <div className="ml-auto" />
        {solution && (
          <Button size="sm" variant="ghost" onClick={() => setShowSolution(true)}>
            <Lightbulb size={15} /> Solution
          </Button>
        )}
      </div>

      {/* Editor */}
      <div className="relative">
        {engine.loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-canvas/60 font-mono text-sm text-muted backdrop-blur-sm">
            <Loader2 size={16} className="animate-spin" /> loading database…
          </div>
        )}
        <SqlEditor value={query} onChange={setQuery} onRun={handleRun} height={minEditorHeight} />
      </div>

      {/* Output */}
      <div className="border-t border-border p-3">
        <AnimatePresence mode="wait">
          {engine.error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-danger" />
              <div>
                <div className="font-medium text-danger">Query error</div>
                <code className="font-mono text-xs text-content/80">{engine.error}</code>
              </div>
            </motion.div>
          ) : engine.result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            >
              <ResultsTable result={engine.result} />
            </motion.div>
          ) : (
            <motion.p
              key="idle"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="px-1 py-3 font-mono text-sm text-faint"
            >
              -- press Run to execute your query
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Solution modal */}
      <Modal open={showSolution} onClose={() => setShowSolution(false)} title="Reference solution">
        <p className="mb-3 text-sm text-muted">
          Try it yourself first — but here's one correct approach:
        </p>
        {solution && <CodeBlock code={solution} />}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setShowSolution(false)}>Close</Button>
          <Button onClick={loadSolution}>Load into editor</Button>
        </div>
      </Modal>

      {/* Schema modal */}
      <Modal open={showSchema} onClose={() => setShowSchema(false)} title="Dataset schema">
        {tables && <SchemaPanel tables={tables} />}
      </Modal>
    </div>
  );
}
