import type { PlaygroundConfig } from './playground';

/**
 * Full authored lesson content. Every lesson is a typed data object rendered
 * through the shared LessonViewer — guaranteeing consistent structure and UI
 * across all 18 modules, and making lessons authorable without touching React.
 *
 * ContentBlock is a small discriminated union so the "Learn" tab can mix prose,
 * highlighted code, callouts, and SVG diagrams in an authored order.
 */

export type ContentBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }           // supports inline `code` spans
  | { kind: 'code'; sql: string; title?: string; caption?: string }
  | { kind: 'callout'; tone: 'info' | 'warning' | 'tip' | 'danger' | 'success'; title?: string; text: string }
  | { kind: 'list'; ordered?: boolean; items: string[] }
  | { kind: 'diagram-join'; joinType: 'inner' | 'left' | 'right' | 'full' | 'cross'; leftLabel?: string; rightLabel?: string; caption?: string }
  | { kind: 'diagram-flow'; activeStep?: string; caption?: string }
  | { kind: 'diagram-table'; name: string; columns: { name: string; isKey?: boolean; isForeign?: boolean }[]; rows?: (string | number)[][]; highlightColumn?: string; caption?: string };

export type ExerciseDifficulty = 'easy' | 'medium' | 'hard';

export interface Exercise {
  id: string;
  difficulty: ExerciseDifficulty;
  objective: string;          // what to accomplish
  starter?: string;           // starter query for the editor
  hints: string[];            // progressive hints
  solution: string;           // full solution SQL
  explanation: string;        // why the solution works
}

export interface MCQ {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Challenge {
  id: string;
  prompt: string;
  solution: string;
  /**
   * Validation: the learner's result is correct if running this checker query
   * yields the same rows, OR we compare against the solution's output at runtime.
   * We store the solution and compare result sets in the QuizPanel.
   */
  hint?: string;
}

export interface CheatSheetRow {
  syntax: string;
  meaning: string;
}

/**
 * A worked, non-executable example for MySQL-only lessons (stored procedures,
 * triggers/events) that SQLite can't run. Shows the MySQL code alongside an
 * authored "expected result / effect" so learners see what it does without a
 * live engine.
 */
export interface WalkthroughStep {
  title: string;
  /** MySQL code for this step. */
  sql: string;
  /** Plain-language explanation of what it does. */
  explanation: string;
  /** Optional simulated output: column headers + rows, shown as a result grid. */
  expected?: { columns: string[]; rows: (string | number)[][] };
  /** Optional non-tabular effect note (e.g. "row inserted into audit_log"). */
  effect?: string;
}

export interface LessonSummary {
  takeaways: string[];
  cheatSheet: CheatSheetRow[];
  mistakes: string[];
  bestPractices: string[];
}

export interface Lesson {
  slug: string;               // matches ModuleMeta.slug
  /** The "Learn" tab content, authored as ordered blocks. */
  content: ContentBlock[];
  /** Dataset + starter/solution for the lesson's main playground. */
  playground: PlaygroundConfig;
  /**
   * For mysql-readonly lessons: worked, non-executable MySQL examples shown in
   * place of the live playground. When present, the viewer renders these
   * instead of an editable SQL surface.
   */
  walkthrough?: WalkthroughStep[];
  exercises: Exercise[];      // 2 easy, 2 medium, 2 hard
  quiz: { mcqs: MCQ[]; challenges: Challenge[] };
  summary: LessonSummary;
}
