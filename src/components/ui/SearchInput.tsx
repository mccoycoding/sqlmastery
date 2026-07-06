import { Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';

/** Controlled search box with a clear button. Used by glossary + reference. */
export function SearchInput({
  value, onChange, placeholder = 'Search…', className, autoFocus, inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-9 text-sm text-content placeholder:text-faint focus:border-accent/50 focus:outline-none"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-faint hover:bg-surface-2 hover:text-content"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
