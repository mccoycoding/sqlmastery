import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check, ChevronLeft, ChevronRight, RotateCcw, Play, Lightbulb, Eye,
  CircleCheck, Circle, Trophy, Database,
} from 'lucide-react';
import type { Project } from '../../types/project';
import { useProjectEngine } from './useProjectEngine';
import { useProgress } from '../../contexts/ProgressContext';
import { SqlEditor } from '../playground';
import { ContentRenderer } from '../lesson/ContentRenderer';
import { ResultsTable, Button, Badge, CodeBlock, Callout, Modal } from '../ui';
import { SchemaPanel } from '../playground/SchemaPanel';
import { cn } from '../../lib/cn';

/**
 * Runs a capstone project: a single evolving dataset worked through in ordered
 * steps. Left rail lists steps with completion; the main panel shows the current
 * step's guidance, a live editor against the shared project DB, and validation.
 */
export function ProjectRunner({ project }: { project: Project }) {
  const engine = useProjectEngine(project);
  const { markComplete, isComplete } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [query, setQuery] = useState(project.steps[0]?.starter ?? '');
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [started, setStarted] = useState(false);

  const step = project.steps[stepIndex];
  const allDone = project.steps.every((s) => engine.completed.has(s.id));

  // Mark the whole module complete once every step passes.
  useMemo(() => {
    if (allDone && !isComplete(project.slug)) markComplete(project.slug, 1);
  }, [allDone, isComplete, markComplete, project.slug]);

  const goToStep = (i: number) => {
    setStepIndex(i);
    setQuery(project.steps[i].starter);
    setRevealedHints(0);
    setShowSolution(false);
    engine.run(''); // clear output area without executing
  };

  const runQuery = () => engine.run(query);
  const checkStep = () => engine.validateStep(step, query);

  // ---- Intro screen ----
  if (!started) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="accent">Capstone Project</Badge>
            <Badge tone="danger">Advanced</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h1>
          <p className="max-w-2xl text-muted">{project.subtitle}</p>
          <div className="query-rule w-24 rounded-full" />
        </div>
        <div className="max-w-3xl">
          <ContentRenderer blocks={project.intro} />
        </div>
        <div className="flex items-center gap-3">
          <Button size="lg" onClick={() => setStarted(true)}>
            Start project <ChevronRight size={18} />
          </Button>
          <span className="text-sm text-faint">{project.steps.length} steps</span>
        </div>
      </div>
    );
  }

  // ---- Completion screen ----
  const completionBanner = allDone && (
    <Callout kind="success" title="Project complete!">
      You worked through every step of {project.title}. This is exactly the kind
      of end-to-end task a data analyst faces — nicely done.
    </Callout>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="accent">Capstone</Badge>
            <span className="text-sm text-faint">
              Step {stepIndex + 1} of {project.steps.length}
            </span>
          </div>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">{project.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setShowSchema(true)}>
            <Database size={15} /> Schema
          </Button>
          <Button size="sm" variant="secondary" onClick={engine.reset}>
            <RotateCcw size={15} /> Reset project
          </Button>
        </div>
      </div>

      {completionBanner}

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* Step rail */}
        <ol className="hidden h-fit space-y-1 lg:block">
          {project.steps.map((s, i) => {
            const done = engine.completed.has(s.id);
            const current = i === stepIndex;
            return (
              <li key={s.id}>
                <button
                  onClick={() => goToStep(i)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                    current ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-surface-2 hover:text-content',
                  )}
                >
                  {done ? <CircleCheck size={16} className="shrink-0 text-success" />
                        : <Circle size={16} className="shrink-0 opacity-40" />}
                  <span className="truncate">{s.title}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Working area */}
        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-faint">Step {stepIndex + 1}</span>
              <Badge tone={step.kind === 'transform' ? 'warning' : 'neutral'}>
                {step.kind === 'transform' ? 'transforms data' : 'read-only'}
              </Badge>
              {engine.completed.has(step.id) && (
                <Badge tone="success"><Check size={11} /> done</Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold">{step.title}</h2>
            <div className="max-w-3xl"><ContentRenderer blocks={step.content} /></div>
          </div>

          {/* Editor */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-2/50 px-3 py-2">
              <Button size="sm" onClick={runQuery} disabled={!engine.ready}>
                <Play size={15} /> Run
              </Button>
              <Button size="sm" variant="primary" onClick={checkStep} disabled={!engine.ready}
                      className="bg-success text-[rgb(var(--accent-contrast))]">
                <Check size={15} /> Check step
              </Button>
              <div className="ml-auto flex items-center gap-2">
                {revealedHints < step.hints.length && (
                  <Button size="sm" variant="ghost" onClick={() => setRevealedHints((n) => n + 1)}>
                    <Lightbulb size={15} /> Hint ({revealedHints}/{step.hints.length})
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setShowSolution((s) => !s)}>
                  <Eye size={15} /> Solution
                </Button>
              </div>
            </div>
            <SqlEditor value={query} onChange={setQuery} onRun={runQuery} height={170} />
          </div>

          {/* Feedback */}
          {engine.feedback === 'pass' && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              <Callout kind="success" title="Correct">
                <ContentRenderer blocks={[{ kind: 'paragraph', text: step.explanation }]} />
              </Callout>
            </motion.div>
          )}
          {engine.feedback === 'fail' && (
            <Callout kind="warning" title="Not quite yet">
              That didn't produce the expected result. Re-read the step, try a hint,
              or peek at the solution — then run and check again.
            </Callout>
          )}
          {engine.error && (
            <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm">
              <span className="font-medium text-danger">Query error:</span>
              <code className="font-mono text-xs text-content/80">{engine.error}</code>
            </div>
          )}

          {/* Hints */}
          {revealedHints > 0 && (
            <ul className="space-y-1.5">
              {step.hints.slice(0, revealedHints).map((h, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted">
                  <span className="text-accent">→</span><span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          {showSolution && <CodeBlock code={step.solution} title="Solution" />}

          {/* Result */}
          {engine.result && <ResultsTable result={engine.result} />}

          {/* Nav */}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button variant="ghost" size="sm" disabled={stepIndex === 0}
                    onClick={() => goToStep(stepIndex - 1)}>
              <ChevronLeft size={16} /> Previous
            </Button>
            {stepIndex < project.steps.length - 1 ? (
              <Button variant="secondary" size="sm" onClick={() => goToStep(stepIndex + 1)}>
                Next step <ChevronRight size={16} />
              </Button>
            ) : allDone ? (
              <span className="flex items-center gap-1.5 text-sm font-medium text-success">
                <Trophy size={16} /> All steps complete
              </span>
            ) : <span />}
          </div>
        </div>
      </div>

      {/* Conclusion (shown when done) */}
      {allDone && (
        <div className="max-w-3xl border-t border-border pt-6">
          <ContentRenderer blocks={project.conclusion} />
        </div>
      )}

      <Modal open={showSchema} onClose={() => setShowSchema(false)} title="Project dataset">
        <SchemaPanel tables={project.tables} />
      </Modal>
    </div>
  );
}
