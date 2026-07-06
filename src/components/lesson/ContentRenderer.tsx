import type { ContentBlock } from '../../types/lesson';
import { InlineText } from './InlineText';
import { CodeBlock, Callout } from '../ui';
import { JoinDiagram, ExecutionFlow, TableDiagram } from '../diagrams';

/** Renders authored lesson content blocks into the "Learn" tab. */
export function ContentRenderer({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}

function Figure({ children, caption }: { children: React.ReactNode; caption?: string }) {
  return (
    <figure className="my-2 flex flex-col items-center gap-2 rounded-xl border border-border bg-surface-2/40 p-5">
      {children}
      {caption && <figcaption className="text-center text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

function Block({ block: b }: { block: ContentBlock }) {
  switch (b.kind) {
    case 'heading':
      return <h3 className="pt-2 text-lg font-semibold tracking-tight">{b.text}</h3>;
    case 'paragraph':
      return <p className="leading-relaxed text-content/90"><InlineText text={b.text} /></p>;
    case 'code':
      return (
        <div className="space-y-1.5">
          <CodeBlock code={b.sql} title={b.title} showLineNumbers />
          {b.caption && <p className="px-1 text-xs text-muted"><InlineText text={b.caption} /></p>}
        </div>
      );
    case 'callout':
      return <Callout kind={b.tone} title={b.title}><InlineText text={b.text} /></Callout>;
    case 'list':
      return b.ordered ? (
        <ol className="ml-5 list-decimal space-y-1.5 text-content/90 marker:text-faint">
          {b.items.map((it, i) => <li key={i} className="pl-1"><InlineText text={it} /></li>)}
        </ol>
      ) : (
        <ul className="ml-5 list-disc space-y-1.5 text-content/90 marker:text-faint">
          {b.items.map((it, i) => <li key={i} className="pl-1"><InlineText text={it} /></li>)}
        </ul>
      );
    case 'diagram-join':
      return (
        <Figure caption={b.caption}>
          <JoinDiagram type={b.joinType} leftLabel={b.leftLabel} rightLabel={b.rightLabel} />
        </Figure>
      );
    case 'diagram-flow':
      return (
        <Figure caption={b.caption}>
          <ExecutionFlow activeStep={b.activeStep} />
        </Figure>
      );
    case 'diagram-table':
      return (
        <Figure caption={b.caption}>
          <TableDiagram name={b.name} columns={b.columns} rows={b.rows} highlightColumn={b.highlightColumn} />
        </Figure>
      );
  }
}
