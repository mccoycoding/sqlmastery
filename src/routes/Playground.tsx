import { SQLPlayground } from '../components/playground';
import { SANDBOX_CONFIG } from '../content/schemas/sandbox';

/** Free-form sandbox. Same SQLPlayground the lessons use, with a demo dataset. */
export default function Playground() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-sm text-accent">-- free-form sandbox</p>
        <h1 className="text-2xl font-semibold tracking-tight">SQL Playground</h1>
        <p className="max-w-2xl text-muted">
          Experiment freely against a sample company database. Everything runs in
          your browser — nothing is saved, so break things without worry.
        </p>
        <div className="query-rule w-24 rounded-full" />
      </div>
      <SQLPlayground config={SANDBOX_CONFIG} minEditorHeight={220} />
    </div>
  );
}
