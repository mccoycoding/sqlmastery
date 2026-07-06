import { useCallback, useState } from 'react';
import { Check, X, RefreshCw, Trophy } from 'lucide-react';
import type { MCQ, Challenge } from '../../types/lesson';
import type { PlaygroundConfig } from '../../types/playground';
import { useDatabase } from '../../contexts/DatabaseContext';
import { resultsMatch } from '../../lib/compareResults';
import { SQLPlayground } from '../playground';
import { Button, Callout, CodeBlock } from '../ui';
import { cn } from '../../lib/cn';
import { InlineText } from './InlineText';

type Schema = Pick<PlaygroundConfig, 'schemaId' | 'seedSql' | 'tables'>;

/**
 * Quiz: multiple-choice questions with immediate feedback + scoring, then
 * practical challenges validated by executing the learner's query and comparing
 * its result set to the solution's. The MCQ score is reported via onScored and
 * used to mark the lesson complete.
 */
export function QuizPanel({
  mcqs, challenges, schema, onScored, readOnly = false,
}: {
  mcqs: MCQ[];
  challenges: Challenge[];
  schema: Schema;
  onScored?: (fraction: number) => void;
  readOnly?: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = mcqs.filter((q) => answers[q.id] === q.correctIndex).length;

  const submit = () => {
    setSubmitted(true);
    onScored?.(mcqs.length ? correctCount / mcqs.length : 1);
  };
  const retry = () => { setAnswers({}); setSubmitted(false); };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Knowledge check</h3>
        {mcqs.map((q, qi) => (
          <div key={q.id} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <p className="font-medium">
              <span className="mr-2 font-mono text-sm text-faint">Q{qi + 1}.</span>
              <InlineText text={q.question} />
            </p>
            <div className="grid gap-2">
              {q.options.map((opt, oi) => {
                const chosen = answers[q.id] === oi;
                const isCorrect = oi === q.correctIndex;
                const showState = submitted && (chosen || isCorrect);
                return (
                  <button
                    key={oi}
                    disabled={submitted}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors',
                      !submitted && chosen && 'border-accent bg-accent/10',
                      !submitted && !chosen && 'border-border hover:border-border-strong hover:bg-surface-2',
                      showState && isCorrect && 'border-success bg-success/10',
                      showState && chosen && !isCorrect && 'border-danger bg-danger/10',
                      submitted && !showState && 'border-border opacity-60',
                    )}
                  >
                    <span className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full border font-mono text-xs',
                      showState && isCorrect && 'border-success text-success',
                      showState && chosen && !isCorrect && 'border-danger text-danger',
                      !showState && 'border-border-strong text-faint',
                    )}>
                      {showState && isCorrect ? <Check size={12} /> :
                       showState && chosen && !isCorrect ? <X size={12} /> :
                       String.fromCharCode(65 + oi)}
                    </span>
                    <span><InlineText text={opt} /></span>
                  </button>
                );
              })}
            </div>
            {submitted && (
              <Callout kind={answers[q.id] === q.correctIndex ? 'success' : 'info'} title={answers[q.id] === q.correctIndex ? 'Correct' : 'Explanation'}>
                <InlineText text={q.explanation} />
              </Callout>
            )}
          </div>
        ))}

        {!submitted ? (
          <Button onClick={submit} disabled={answeredCount < mcqs.length}>
            {answeredCount < mcqs.length
              ? `Answer all ${mcqs.length} questions (${answeredCount}/${mcqs.length})`
              : 'Submit answers'}
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface-2/50 p-4">
            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-warning" />
              <span className="font-semibold">{correctCount} / {mcqs.length} correct</span>
            </div>
            <Button size="sm" variant="secondary" onClick={retry}>
              <RefreshCw size={15} /> Try again
            </Button>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Practical challenges</h3>
        <p className="text-sm text-muted">
          Write a query that produces the required result, then Run it — your
          output is checked against the expected answer automatically.
        </p>
        {challenges.map((c, i) => (
          <ChallengeCard key={c.id} challenge={c} schema={schema} index={i} readOnly={readOnly} />
        ))}
      </section>
    </div>
  );
}

function ChallengeCard({
  challenge, schema, index, readOnly = false,
}: {
  challenge: Challenge;
  schema: Schema;
  index: number;
  readOnly?: boolean;
}) {
  const db = useDatabase();
  const [status, setStatus] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [showSolution, setShowSolution] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Validate on each run: execute the learner's query + the solution against the
  // active DB and compare result sets (order-insensitive).
  const validate = useCallback(
    (query: string) => {
      if (!query.trim() || query.trim().startsWith('--')) { setStatus('idle'); return; }
      const mine = db.run(query);
      const expected = db.run(challenge.solution);
      setStatus(
        mine.ok && expected.ok && resultsMatch(mine.result, expected.result) ? 'pass' : 'fail',
      );
    },
    [db, challenge.solution],
  );

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <p className="font-medium">
        <span className="mr-2 font-mono text-sm text-faint">Challenge {index + 1}.</span>
        <InlineText text={challenge.prompt} />
      </p>
      {readOnly ? (
        <p className="text-sm text-muted">
          Think through the MySQL you'd write, then reveal the solution to compare.
        </p>
      ) : (
        <SQLPlayground
          config={{ ...schema, starterQuery: '-- your query\n', solution: challenge.solution }}
          minEditorHeight={140}
          onRunResult={validate}
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        {!readOnly && status === 'pass' && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-success">
            <Check size={16} /> Correct — your result matches the expected output
          </span>
        )}
        {!readOnly && status === 'fail' && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-danger">
            <X size={16} /> Not matching yet — keep tweaking
          </span>
        )}
        {challenge.hint && (
          <Button size="sm" variant="ghost" onClick={() => setShowHint((h) => !h)}>
            {showHint ? 'Hide hint' : 'Hint'}
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => setShowSolution((s) => !s)}>
          {showSolution ? 'Hide solution' : 'Solution'}
        </Button>
      </div>
      {showHint && challenge.hint && (
        <p className="text-sm text-muted"><span className="text-accent">→ </span><InlineText text={challenge.hint} /></p>
      )}
      {showSolution && <CodeBlock code={challenge.solution} title="Expected solution" />}
    </div>
  );
}
