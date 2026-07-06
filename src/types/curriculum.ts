/** Shared curriculum types. Lessons themselves are authored as data in Phase 5;
 *  this manifest is the lightweight index the shell/dashboard/routing rely on. */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Engine = 'sqlite' | 'mysql-readonly';
export type ModuleKind = 'lesson' | 'project';

export interface ModuleMeta {
  /** URL slug, e.g. "joins" -> /learn/joins */
  slug: string;
  /** 1-based order shown to the learner. */
  order: number;
  title: string;
  blurb: string;
  difficulty: Difficulty;
  engine: Engine;
  kind: ModuleKind;
  /** Rough minutes; drives the dashboard time estimate. */
  estMinutes: number;
}
