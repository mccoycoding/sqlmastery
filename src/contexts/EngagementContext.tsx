import { createContext, useContext, useCallback, useMemo, type ReactNode } from 'react';
import { KEYS } from '../lib/storage';
import { useStorage } from '../hooks/useStorage';
import { useProgress } from './ProgressContext';
import { TOTAL_MODULES } from '../content/curriculum';
import { EMPTY_STREAK, recordActivity, displayStreak } from '../lib/streak';
import { evaluateAchievements, type AchievementContext } from '../content/achievements';
import type { StreakState } from '../types/progress';

interface EngagementCtx {
  /** Streak to display right now (0 if lapsed). */
  currentStreak: number;
  bestStreak: number;
  /** Record activity for today (call when the learner does something meaningful). */
  recordActivityToday: () => void;
  achievements: ReturnType<typeof evaluateAchievements>['results'];
  earnedCount: number;
  totalAchievements: number;
  resetEngagement: () => void;
}

const Ctx = createContext<EngagementCtx | null>(null);

export function EngagementProvider({ children }: { children: ReactNode }) {
  const { state } = useProgress();
  const { value: streak, setValue: setStreak } = useStorage<StreakState>(KEYS.streak, EMPTY_STREAK);

  const recordActivityToday = useCallback(() => {
    setStreak((prev) => recordActivity(prev));
  }, [setStreak]);

  const api = useMemo<EngagementCtx>(() => {
    const completedSlugs = Object.entries(state.modules)
      .filter(([, m]) => m.completed)
      .map(([slug]) => slug);
    const perfectQuizzes = Object.values(state.modules).filter(
      (m) => (m.quizScore ?? 0) >= 1,
    ).length;

    const achCtx: AchievementContext = {
      completedSlugs,
      completedCount: completedSlugs.length,
      totalModules: TOTAL_MODULES,
      bestStreak: streak.best,
      currentStreak: displayStreak(streak),
      perfectQuizzes,
    };
    const { results, earnedCount, total } = evaluateAchievements(achCtx);

    return {
      currentStreak: displayStreak(streak),
      bestStreak: streak.best,
      recordActivityToday,
      achievements: results,
      earnedCount,
      totalAchievements: total,
      resetEngagement: () => setStreak(EMPTY_STREAK),
    };
  }, [state, streak, recordActivityToday, setStreak]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useEngagement() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useEngagement must be used within EngagementProvider');
  return ctx;
}
