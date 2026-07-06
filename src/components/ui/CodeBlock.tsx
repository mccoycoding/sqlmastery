import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeSql, type TokenType } from '../../lib/sqlHighlight';
import { cn } from '../../lib/cn';

/** Token colors, themed via CSS variables so they adapt to light/dark. */
const tokenColor: Record<TokenType, string> = {
  keyword: 'text-[rgb(var(--accent))] font-medium',
  function: 'text-[rgb(var(--warning))]',
  string: 'text-[rgb(var(--success))]',
  number: 'text-[rgb(var(--danger))]',
  comment: 'text-faint italic',
  operator: 'text-muted',
  punctuation: 'text-muted',
  identifier: 'text-content',
  plain: 'text-content',
};

/**
 * Read-only SQL snippet with syntax highlighting, optional line numbers, and a
 * copy button. For editable queries, use SQLPlayground (Phase 4) instead.
 */
export function CodeBlock({
  code, language = 'sql', showLineNumbers = false, className, title,
}: {
  code: string;
  language?: 'sql' | 'text';
  showLineNumbers?: boolean;
  className?: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);
  const trimmed = code.replace(/\n$/, '');
  const lines = trimmed.split('\n');

  const copy = async () => {
    await navigator.clipboard.writeText(trimmed);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className={cn('group overflow-hidden rounded-xl border border-border bg-[rgb(var(--canvas))]', className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-2">
          <span className="font-mono text-xs text-muted">{title}</span>
        </div>
      )}
      <div className="relative">
        <button
          onClick={copy}
          aria-label="Copy code"
          className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface text-muted opacity-0 transition-opacity hover:text-content group-hover:opacity-100 focus-visible:opacity-100"
        >
          {copied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
        </button>
        <pre className="overflow-x-auto p-4 text-sm leading-relaxed">
          <code className="font-mono">
            {lines.map((line, i) => (
              <div key={i} className="table-row">
                {showLineNumbers && (
                  <span className="table-cell select-none pr-4 text-right text-faint">
                    {i + 1}
                  </span>
                )}
                <span className="table-cell">
                  {language === 'sql'
                    ? tokenizeSql(line).map((t, j) => (
                        <span key={j} className={tokenColor[t.type]}>{t.text}</span>
                      ))
                    : line || '\u00A0'}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
