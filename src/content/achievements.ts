import type { ProgressState } from '../types/progress';

/**
 * Achievement definitions. Each has a predicate over progress + streak state, so
 * "earned" status is derived, never stored inconsistently. Icons are lucide names
 * resolved in the Achievements page.
 */
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
  /** Returns true when earned. */
  earned: (ctx: AchievementContext) => boolean;
  /** Optional progress fraction (0..1) for a partial bar. */
  progress?: (ctx: AchievementContext) => number;
}

export interface AchievementContext {
  completedSlugs: string[];
  completedCount: number;
  totalModules: number;
  bestStreak: number;
  currentStreak: number;
  perfectQuizzes: number; // quizzes scored 100%
}

const has = (ctx: AchievementContext, slug: string) => ctx.completedSlugs.includes(slug);

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-query', title: 'First Query', icon: 'Play',
    description: 'Complete your first lesson.',
    earned: (c) => c.completedCount >= 1,
    progress: (c) => Math.min(c.completedCount / 1, 1),
  },
  {
    id: 'the-basics', title: 'The Basics', icon: 'BookOpen',
    description: 'Complete SELECT, WHERE, and ORDER BY fundamentals (first 3 lessons).',
    earned: (c) => has(c, 'setup') && has(c, 'select') && has(c, 'where'),
    progress: (c) => (['setup','select','where'].filter((s) => has(c, s)).length) / 3,
  },
  {
    id: 'join-master', title: 'Join Master', icon: 'Link',
    description: 'Complete the JOINs lesson.',
    earned: (c) => has(c, 'joins'),
  },
  {
    id: 'aggregator', title: 'Aggregator', icon: 'Sigma',
    description: 'Complete GROUP BY and HAVING.',
    earned: (c) => has(c, 'group-by') && has(c, 'having-vs-where'),
    progress: (c) => (['group-by','having-vs-where'].filter((s) => has(c, s)).length) / 2,
  },
  {
    id: 'window-shopper', title: 'Window Shopper', icon: 'LayoutGrid',
    description: 'Complete the Window Functions lesson — the analytical big leagues.',
    earned: (c) => has(c, 'window-functions'),
  },
  {
    id: 'halfway', title: 'Halfway There', icon: 'Milestone',
    description: 'Complete half of all modules.',
    earned: (c) => c.completedCount >= Math.ceil(c.totalModules / 2),
    progress: (c) => Math.min(c.completedCount / Math.ceil(c.totalModules / 2), 1),
  },
  {
    id: 'data-cleaner', title: 'Data Cleaner', icon: 'Sparkles',
    description: 'Finish the Data Cleaning capstone project.',
    earned: (c) => has(c, 'data-cleaning'),
  },
  {
    id: 'analyst', title: 'The Analyst', icon: 'TrendingUp',
    description: 'Finish the Exploratory Data Analysis capstone project.',
    earned: (c) => has(c, 'eda'),
  },
  {
    id: 'perfectionist', title: 'Perfectionist', icon: 'Target',
    description: 'Score 100% on 3 lesson quizzes.',
    earned: (c) => c.perfectQuizzes >= 3,
    progress: (c) => Math.min(c.perfectQuizzes / 3, 1),
  },
  {
    id: 'streak-3', title: 'On a Roll', icon: 'Flame',
    description: 'Reach a 3-day learning streak.',
    earned: (c) => c.bestStreak >= 3,
    progress: (c) => Math.min(c.bestStreak / 3, 1),
  },
  {
    id: 'streak-7', title: 'Dedicated', icon: 'Zap',
    description: 'Reach a 7-day learning streak.',
    earned: (c) => c.bestStreak >= 7,
    progress: (c) => Math.min(c.bestStreak / 7, 1),
  },
  {
    id: 'graduate', title: 'SQL Master', icon: 'GraduationCap',
    description: 'Complete every module in the course.',
    earned: (c) => c.completedCount >= c.totalModules,
    progress: (c) => c.completedCount / c.totalModules,
  },
];

/** Compute earned/total and the derived achievement list for a context. */
export function evaluateAchievements(ctx: AchievementContext) {
  const results = ACHIEVEMENTS.map((a) => ({
    ...a,
    isEarned: a.earned(ctx),
    fraction: a.progress ? a.progress(ctx) : (a.earned(ctx) ? 1 : 0),
  }));
  return { results, earnedCount: results.filter((r) => r.isEarned).length, total: ACHIEVEMENTS.length };
}

export type { ProgressState };
