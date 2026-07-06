import type { ContentBlock } from './lesson';
import type { TableSchema } from './playground';

/**
 * A capstone project: a guided, multi-step analysis or cleaning task over one
 * evolving dataset. Unlike lessons (independent tabs, reset-per-run), a project
 * is sequential — later steps build on the state produced by earlier ones.
 */

export type StepKind = 'read' | 'transform';

export interface ProjectStep {
  id: string;
  title: string;
  /** Narrative + guidance for this step (rendered like lesson content). */
  content: ContentBlock[];
  /**
   * 'read'      — a query that inspects data (SELECT); validated by result set.
   * 'transform' — a mutation (UPDATE/DELETE/INSERT) that changes the dataset;
   *               validated by checking the data's state afterward.
   */
  kind: StepKind;
  /** Starter query pre-filled in the editor. */
  starter: string;
  /** Reference solution for this step. */
  solution: string;
  /** Progressive hints. */
  hints: string[];
  /**
   * Validation query run AFTER the learner's query. Its result is compared to
   * `expected`. For 'read' steps this is usually the learner's own query; for
   * 'transform' steps it inspects the resulting table state (e.g. a COUNT).
   * If omitted, the learner's query result is compared to the solution's.
   */
  check?: string;
  /** Plain-language explanation shown once the step is complete. */
  explanation: string;
}

export interface Project {
  slug: 'data-cleaning' | 'eda';
  title: string;
  subtitle: string;
  /** Overview shown before the steps begin. */
  intro: ContentBlock[];
  /** Seed SQL building the project's starting dataset. */
  seedSql: string;
  /** Human-readable schema for the Schema panel. */
  tables: TableSchema[];
  steps: ProjectStep[];
  /** Closing takeaways once all steps are done. */
  conclusion: ContentBlock[];
}
