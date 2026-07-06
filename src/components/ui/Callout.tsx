import type { ReactNode } from 'react';
import { Info, AlertTriangle, Lightbulb, XCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/cn';

type Kind = 'info' | 'warning' | 'tip' | 'danger' | 'success';

const kinds: Record<Kind, { icon: typeof Info; cls: string; iconCls: string; label: string }> = {
  info:    { icon: Info,          cls: 'border-accent/30 bg-accent/5',   iconCls: 'text-accent',  label: 'Note' },
  warning: { icon: AlertTriangle, cls: 'border-warning/30 bg-warning/5', iconCls: 'text-warning', label: 'Watch out' },
  tip:     { icon: Lightbulb,     cls: 'border-success/30 bg-success/5', iconCls: 'text-success', label: 'Tip' },
  danger:  { icon: XCircle,       cls: 'border-danger/30 bg-danger/5',   iconCls: 'text-danger',  label: 'Common mistake' },
  success: { icon: CheckCircle2,  cls: 'border-success/30 bg-success/5', iconCls: 'text-success', label: 'Best practice' },
};

/** Semantic call-out box for notes, mistakes, tips, and best practices. */
export function Callout({
  kind = 'info', title, children,
}: { kind?: Kind; title?: string; children: ReactNode }) {
  const { icon: Icon, cls, iconCls, label } = kinds[kind];
  return (
    <div className={cn('flex gap-3 rounded-xl border p-4', cls)}>
      <Icon size={18} className={cn('mt-0.5 shrink-0', iconCls)} />
      <div className="min-w-0 space-y-1 text-sm">
        <div className={cn('font-semibold', iconCls)}>{title ?? label}</div>
        <div className="leading-relaxed text-content/90">{children}</div>
      </div>
    </div>
  );
}
