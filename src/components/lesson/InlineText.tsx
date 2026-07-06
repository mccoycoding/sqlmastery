import { Fragment, type ReactNode } from 'react';

/**
 * Renders authored text with lightweight inline markup:
 *   `code`      → monospace accent chip
 *   **bold**    → semibold
 *   *italic*    → italic
 * Keeps lesson content authorable as plain strings while allowing emphasis.
 * Tokenized in one pass so markers never render as literal characters.
 */
const TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;

export function InlineText({ text }: { text: string }): ReactNode {
  const parts = text.split(TOKEN_RE);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith('`') && p.endsWith('`')) {
          return (
            <code key={i} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-accent">
              {p.slice(1, -1)}
            </code>
          );
        }
        if (p.startsWith('**') && p.endsWith('**')) {
          return <strong key={i} className="font-semibold text-content">{p.slice(2, -2)}</strong>;
        }
        if (p.startsWith('*') && p.endsWith('*')) {
          return <em key={i}>{p.slice(1, -1)}</em>;
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
