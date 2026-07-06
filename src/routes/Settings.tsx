import { useRef, useState } from 'react';
import { Moon, Sun, Download, Upload, Trash2, Keyboard, Check, AlertTriangle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useProgress } from '../contexts/ProgressContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useEngagement } from '../contexts/EngagementContext';
import { KEYS, STORAGE_NS } from '../lib/storage';
import { Button, Modal, Callout } from '../components/ui';
import { cn } from '../lib/cn';

const SHORTCUTS: { keys: string; action: string }[] = [
  { keys: 'Ctrl / ⌘ + Enter', action: 'Run the current query in any editor' },
  { keys: 'Ctrl / ⌘ + K', action: 'Focus search (Glossary & Reference pages)' },
  { keys: 'Tab', action: 'Accept an autocomplete suggestion in the editor' },
  { keys: 'Esc', action: 'Close a dialog or the schema panel' },
];

/** App settings: theme, data export/import, progress reset, keyboard shortcuts. */
export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { reset: resetProgress } = useProgress();
  const { reset: resetFavorites } = useFavorites();
  const { resetEngagement } = useEngagement();
  const [confirmReset, setConfirmReset] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportData = () => {
    const payload: Record<string, unknown> = { _exported: new Date().toISOString(), _app: 'sql-mastery' };
    for (const key of Object.values(KEYS)) {
      const raw = localStorage.getItem(STORAGE_NS + key);
      if (raw != null) payload[key] = JSON.parse(raw);
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sql-mastery-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Progress exported');
  };

  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data._app !== 'sql-mastery') { flash('Not a SQL Mastery backup file', true); return; }
        for (const key of Object.values(KEYS)) {
          if (key in data) localStorage.setItem(STORAGE_NS + key, JSON.stringify(data[key]));
        }
        flash('Import complete — reloading…');
        setTimeout(() => window.location.reload(), 900);
      } catch {
        flash('Could not read that file', true);
      }
    };
    reader.readAsText(file);
  };

  const doReset = () => {
    resetProgress();
    resetFavorites();
    resetEngagement();
    setConfirmReset(false);
    flash('All progress reset');
  };

  const flash = (msg: string, isError = false) => {
    setStatus((isError ? '⚠ ' : '✓ ') + msg);
    setTimeout(() => setStatus(null), 3000);
  };

  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-sm text-accent">-- preferences</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="text-muted">Appearance, your data, and keyboard shortcuts.</p>
        <div className="query-rule w-24 rounded-full" />
      </header>

      {status && (
        <div className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-2 text-sm text-content">{status}</div>
      )}

      {/* Appearance */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Appearance</h2>
        <div className="flex gap-2 rounded-2xl border border-border bg-surface p-2">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium capitalize transition-colors',
                theme === t ? 'bg-accent text-[rgb(var(--accent-contrast))]' : 'text-muted hover:bg-surface-2',
              )}
            >
              {t === 'dark' ? <Moon size={16} /> : <Sun size={16} />} {t} mode
            </button>
          ))}
        </div>
      </section>

      {/* Data */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Your data</h2>
        <p className="text-sm text-muted">
          Progress, streaks, favorites, and notes are stored locally in this browser.
          Export a backup or move it to another device.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportData}><Download size={16} /> Export backup</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}><Upload size={16} /> Import backup</Button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden"
                 onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
        </div>
        <div className="rounded-2xl border border-danger/30 bg-danger/[0.03] p-4">
          <div className="flex items-center gap-2 font-medium text-danger"><AlertTriangle size={16} /> Danger zone</div>
          <p className="mt-1 text-sm text-muted">Reset all progress, streaks, favorites, and notes. This cannot be undone.</p>
          <Button variant="secondary" className="mt-3 border-danger/40 text-danger hover:bg-danger/10"
                  onClick={() => setConfirmReset(true)}>
            <Trash2 size={16} /> Reset all progress
          </Button>
        </div>
      </section>

      {/* Shortcuts */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Keyboard size={18} /> Keyboard shortcuts</h2>
        <div className="overflow-hidden rounded-2xl border border-border">
          {SHORTCUTS.map((s, i) => (
            <div key={s.keys} className={cn('flex items-center justify-between gap-4 px-4 py-3', i > 0 && 'border-t border-border')}>
              <span className="text-sm text-muted">{s.action}</span>
              <kbd className="shrink-0 rounded-lg border border-border bg-surface-2 px-2.5 py-1 font-mono text-xs text-content">{s.keys}</kbd>
            </div>
          ))}
        </div>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all progress?">
        <div className="space-y-4">
          <Callout kind="warning" title="This cannot be undone">
            Every completed lesson, your streak, favorites, and all notes will be
            permanently erased from this browser.
          </Callout>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
            <Button variant="secondary" className="border-danger/40 text-danger hover:bg-danger/10" onClick={doReset}>
              <Check size={16} /> Yes, reset everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
