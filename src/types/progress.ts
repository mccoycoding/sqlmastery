/** Shared progress types (kept separate so content files can import without cycles). */
export interface ModuleProgress {
  completed: boolean;
  quizScore?: number;   // 0..1
  completedAt?: string; // ISO
}

export interface ProgressState {
  modules: Record<string, ModuleProgress>;
}

/** Streak state: consecutive days of activity. */
export interface StreakState {
  current: number;
  best: number;
  lastActiveDate: string | null; // YYYY-MM-DD
}
