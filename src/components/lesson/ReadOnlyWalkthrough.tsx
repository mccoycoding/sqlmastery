import { Info } from 'lucide-react';
import type { WalkthroughStep } from '../../types/lesson';
import { CodeBlock, Callout } from '../ui';
import { InlineText } from './InlineText';

/**
 * Renders worked MySQL examples for read-only lessons (stored procedures,
 * triggers/events) that the in-browser SQLite engine can't execute. Each step
 * shows the MySQL code, an explanation, and an authored "expected output" or
 * "effect" so learners see the behavior without a live engine.
 */
export function ReadOnlyWalkthrough({ steps }: { steps: WalkthroughStep[] }) {
  return (
    <div className="space-y-5">
      <Callout kind="info" title="MySQL walkthrough">
        These features are MySQL-specific and can't run in the in-browser SQLite
        engine, so this tab shows worked examples with their expected results
        rather than a live editor. Run them in your own MySQL to see them in
        action — the concepts and syntax are exactly what you'll use there.
      </Callout>

      {steps.map((step, i) => (
        <div key={i} className="space-y-2 rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-accent/10 font-mono text-xs text-accent">
              {i + 1}
            </span>
            <h3 className="font-semibold">{step.title}</h3>
          </div>

          <CodeBlock code={step.sql} title="MySQL" showLineNumbers />

          <p className="text-sm text-muted">
            <InlineText text={step.explanation} />
          </p>

          {step.expected && (
            <div className="space-y-1.5">
              <div className="text-xs font-medium uppercase tracking-wider text-faint">
                Expected result
              </div>
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-surface-2">
                      {step.expected.columns.map((c, ci) => (
                        <th key={ci} className="border-b border-border px-3 py-1.5 text-left font-mono text-xs font-semibold text-accent">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {step.expected.rows.map((row, ri) => (
                      <tr key={ri} className="hover:bg-surface-2/40">
                        {row.map((cell, ci) => (
                          <td key={ci} className="border-b border-border/50 px-3 py-1.5 font-mono text-xs tabular-nums text-content">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {step.effect && (
            <div className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/5 p-3 text-sm">
              <Info size={15} className="mt-0.5 shrink-0 text-success" />
              <span className="text-content/90"><InlineText text={step.effect} /></span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
