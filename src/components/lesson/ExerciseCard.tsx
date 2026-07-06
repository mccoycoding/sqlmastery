import { useState } from 'react';
import { Lightbulb, Eye, EyeOff } from 'lucide-react';
import type { Exercise } from '../../types/lesson';
import type { PlaygroundConfig } from '../../types/playground';
import { SQLPlayground } from '../playground';
import { Badge, Button, CodeBlock, Callout } from '../ui';
import { InlineText } from './InlineText';

const toneFor = { easy: 'success', medium: 'warning', hard: 'danger' } as const;

/**
 * One exercise: objective, an embedded playground seeded with the lesson's
 * dataset, progressively-revealed hints, and a solution + explanation. Each
 * card reuses the shared SQLPlayground so behavior matches the lesson exactly.
 */
export function ExerciseCard({
  exercise, schema, index, readOnly = false,
}: {
  exercise: Exercise;
  schema: Pick<PlaygroundConfig, 'schemaId' | 'seedSql' | 'tables'>;
  index: number;
  readOnly?: boolean;
}) {
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const config: PlaygroundConfig = {
    ...schema,
    starterQuery: exercise.starter ?? '-- write your query here\n',
    solution: exercise.solution,
  };

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-faint">#{index + 1}</span>
            <Badge tone={toneFor[exercise.difficulty]} className="capitalize">
              {exercise.difficulty}
            </Badge>
          </div>
          <p className="font-medium leading-snug"><InlineText text={exercise.objective} /></p>
        </div>
      </div>

      {/* Live editor for executable lessons; a read-only starter snippet for
          MySQL-only lessons that SQLite can't run. */}
      {readOnly ? (
        exercise.starter && <CodeBlock code={exercise.starter} title="Starter (MySQL)" />
      ) : (
        <SQLPlayground config={config} minEditorHeight={140} />
      )}

      {/* Progressive hints */}
      <div className="flex flex-wrap items-center gap-2">
        {revealedHints < exercise.hints.length && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setRevealedHints((n) => n + 1)}
          >
            <Lightbulb size={15} />
            {revealedHints === 0 ? 'Show a hint' : 'Next hint'}
            <span className="ml-1 text-faint">
              ({revealedHints}/{exercise.hints.length})
            </span>
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setShowSolution((s) => !s)}
        >
          {showSolution ? <EyeOff size={15} /> : <Eye size={15} />}
          {showSolution ? 'Hide solution' : 'Reveal solution'}
        </Button>
      </div>

      {revealedHints > 0 && (
        <ul className="space-y-1.5">
          {exercise.hints.slice(0, revealedHints).map((h, i) => (
            <li key={i} className="flex gap-2 text-sm text-muted">
              <span className="text-accent">→</span>
              <span><InlineText text={h} /></span>
            </li>
          ))}
        </ul>
      )}

      {showSolution && (
        <div className="space-y-2">
          <CodeBlock code={exercise.solution} title="Solution" />
          <Callout kind="info" title="Why this works">
            <InlineText text={exercise.explanation} />
          </Callout>
        </div>
      )}
    </div>
  );
}
