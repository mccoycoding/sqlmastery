import { Check, AlertCircle, Sparkles } from 'lucide-react';
import type { LessonSummary } from '../../types/lesson';
import { Callout } from '../ui';
import { InlineText } from './InlineText';

/** End-of-lesson recap: takeaways, cheat sheet, mistakes, best practices. */
export function SummaryPanel({ summary }: { summary: LessonSummary }) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles size={18} className="text-accent" /> Key takeaways
        </h3>
        <ul className="space-y-2">
          {summary.takeaways.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-sm">
              <Check size={16} className="mt-0.5 shrink-0 text-success" />
              <span className="text-content/90"><InlineText text={t} /></span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Cheat sheet</h3>
        <div className="overflow-hidden rounded-2xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-2">
                <th className="border-b border-border px-4 py-2 text-left font-mono text-xs font-semibold text-accent">Syntax</th>
                <th className="border-b border-border px-4 py-2 text-left font-mono text-xs font-semibold text-accent">What it does</th>
              </tr>
            </thead>
            <tbody>
              {summary.cheatSheet.map((row, i) => (
                <tr key={i} className="hover:bg-surface-2/40">
                  <td className="border-b border-border/50 px-4 py-2 align-top">
                    <code className="font-mono text-xs text-content">{row.syntax}</code>
                  </td>
                  <td className="border-b border-border/50 px-4 py-2 text-muted">
                    <InlineText text={row.meaning} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <AlertCircle size={18} className="text-danger" /> Common mistakes
          </h3>
          <div className="space-y-2">
            {summary.mistakes.map((m, i) => (
              <Callout key={i} kind="danger" title=" ">
                <InlineText text={m} />
              </Callout>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Check size={18} className="text-success" /> Best practices
          </h3>
          <div className="space-y-2">
            {summary.bestPractices.map((b, i) => (
              <Callout key={i} kind="success" title=" ">
                <InlineText text={b} />
              </Callout>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
