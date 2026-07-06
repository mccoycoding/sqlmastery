import type { StreakState } from '../types/progress';

/** Local YYYY-MM-DD for a date (no timezone surprises from toISOString). */
export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Difference in whole days between two YYYY-MM-DD keys (b - a). */
export function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.round((db.getTime() - da.getTime()) / 86_400_000);
}

/**
 * Given the current streak state and "today", return the updated state after
 * recording activity. Same-day activity is idempotent; consecutive days extend
 * the streak; a gap resets it to 1.
 */
export function recordActivity(state: StreakState, today = dayKey()): StreakState {
  if (state.lastActiveDate === today) return state; // already counted today

  if (!state.lastActiveDate) {
    return { current: 1, best: Math.max(1, state.best), lastActiveDate: today };
  }

  const gap = daysBetween(state.lastActiveDate, today);
  const current = gap === 1 ? state.current + 1 : 1; // consecutive vs reset
  return {
    current,
    best: Math.max(state.best, current),
    lastActiveDate: today,
  };
}

/**
 * The streak as it should be *displayed* right now: if the last activity was
 * before yesterday, the visible current streak is 0 (it has lapsed), even though
 * the stored value only updates on the next activity.
 */
export function displayStreak(state: StreakState, today = dayKey()): number {
  if (!state.lastActiveDate) return 0;
  const gap = daysBetween(state.lastActiveDate, today);
  if (gap <= 0) return state.current; // today
  if (gap === 1) return state.current; // yesterday — still alive today
  return 0; // lapsed
}

export const EMPTY_STREAK: StreakState = { current: 0, best: 0, lastActiveDate: null };
