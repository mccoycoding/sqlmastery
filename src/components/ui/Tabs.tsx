import {
  createContext, useContext, useId, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/cn';

/**
 * Accessible tabs (WAI-ARIA tab pattern): roving arrow-key focus, an animated
 * active indicator that slides between triggers, and controlled OR uncontrolled
 * usage. Powers the lesson viewer's Learn/Playground/Exercises/Quiz/Summary bar.
 */
interface TabsCtx {
  value: string;
  setValue: (v: string) => void;
  baseId: string;
}
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tabs.* must be used inside <Tabs>');
  return c;
};

export function Tabs({
  defaultValue, value: controlled, onValueChange, children, className,
}: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue ?? '');
  const baseId = useId();
  const value = controlled ?? internal;
  const setValue = (v: string) => {
    if (controlled === undefined) setInternal(v);
    onValueChange?.(v);
  };
  return (
    <Ctx.Provider value={{ value, setValue, baseId }}>
      <div className={className}>{children}</div>
    </Ctx.Provider>
  );
}

export function TabsList({
  children, className,
}: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  // Arrow-key roving focus across enabled tab triggers.
  const onKeyDown = (e: KeyboardEvent) => {
    const tabs = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? [],
    );
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let n = i;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    else return;
    e.preventDefault();
    tabs[n].focus();
  };

  return (
    <div
      ref={ref}
      role="tablist"
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex items-center gap-1 overflow-x-auto border-b border-border',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value, children, disabled,
}: { value: string; children: ReactNode; disabled?: boolean }) {
  const { value: active, setValue, baseId } = useTabs();
  const selected = active === value;
  return (
    <button
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      disabled={disabled}
      onClick={() => setValue(value)}
      className={cn(
        'relative shrink-0 px-4 py-2.5 text-sm font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-40',
        selected ? 'text-content' : 'text-muted hover:text-content',
      )}
    >
      {children}
      {selected && (
        <motion.span
          layoutId={`${baseId}-underline`}
          className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent"
          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
        />
      )}
    </button>
  );
}

export function TabsContent({
  value, children, className,
}: { value: string; children: ReactNode; className?: string }) {
  const { value: active, baseId } = useTabs();
  if (active !== value) return null;
  return (
    <motion.div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('focus:outline-none', className)}
    >
      {children}
    </motion.div>
  );
}
