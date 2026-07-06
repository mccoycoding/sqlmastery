import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { KEYS } from '../lib/storage';
import { useStorage } from '../hooks/useStorage';
import { TOTAL_MODULES } from '../content/curriculum';

/** Per-module progress record. Extendable without breaking stored data. */
interface ModuleProgress {
  completed: boolean;
  quizScore?: number;      // 0..1
  completedAt?: string;    // ISO
}

interface ProgressState {
  modules: Record<string, ModuleProgress>;
}

interface ProgressCtx {
  state: ProgressState;
  isComplete: (slug: string) => boolean;
  markComplete: (slug: string, quizScore?: number) => void;
  markIncomplete: (slug: string) => void;
  completedCount: number;
  percent: number; // 0..100
  reset: () => void;
  hydrated: boolean;
}

const EMPTY: ProgressState = { modules: {} };
const Ctx = createContext<ProgressCtx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { value, setValue, hydrated } = useStorage<ProgressState>(
    KEYS.progress,
    EMPTY,
  );

  const api = useMemo<ProgressCtx>(() => {
    const completedCount = Object.values(value.modules).filter(
      (m) => m.completed,
    ).length;
    return {
      state: value,
      hydrated,
      isComplete: (slug) => !!value.modules[slug]?.completed,
      markComplete: (slug, quizScore) =>
        setValue((prev) => ({
          modules: {
            ...prev.modules,
            [slug]: {
              completed: true,
              quizScore,
              completedAt: new Date().toISOString(),
            },
          },
        })),
      markIncomplete: (slug) =>
        setValue((prev) => {
          const next = { ...prev.modules };
          delete next[slug];
          return { modules: next };
        }),
      completedCount,
      percent: Math.round((completedCount / TOTAL_MODULES) * 100),
      reset: () => setValue(EMPTY),
    };
  }, [value, setValue, hydrated]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider');
  return ctx;
}
