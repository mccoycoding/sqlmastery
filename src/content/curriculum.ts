import type { ModuleMeta } from '../types/curriculum';

/**
 * The 18-module curriculum, inspired by (not copied from) the referenced course.
 * This is the manifest only — full lesson content is authored per-module in
 * Phase 5. Engine flag marks which run live in the browser (sqlite) vs. which
 * are guided MySQL walkthroughs (mysql-readonly) for features SQLite lacks.
 */
export const CURRICULUM: ModuleMeta[] = [
  { slug: 'setup', order: 1, title: 'Installing MySQL & Database Setup', blurb: 'Get a database running and learn how data is organized.', difficulty: 'beginner', engine: 'mysql-readonly', kind: 'lesson', estMinutes: 20 },
  { slug: 'select', order: 2, title: 'SELECT Statements', blurb: 'Ask a database questions and read rows back.', difficulty: 'beginner', engine: 'sqlite', kind: 'lesson', estMinutes: 25 },
  { slug: 'where', order: 3, title: 'The WHERE Clause', blurb: 'Filter rows down to exactly what you need.', difficulty: 'beginner', engine: 'sqlite', kind: 'lesson', estMinutes: 25 },
  { slug: 'group-by', order: 4, title: 'GROUP BY', blurb: 'Collapse many rows into per-group summaries.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 30 },
  { slug: 'having-vs-where', order: 5, title: 'HAVING vs WHERE', blurb: 'Filter before grouping vs. after — and why it matters.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 20 },
  { slug: 'limit-aliasing', order: 6, title: 'LIMIT and Aliasing', blurb: 'Cap results and rename columns for clarity.', difficulty: 'beginner', engine: 'sqlite', kind: 'lesson', estMinutes: 15 },
  { slug: 'joins', order: 7, title: 'JOINs', blurb: 'Combine rows across related tables.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 40 },
  { slug: 'unions', order: 8, title: 'UNIONs', blurb: 'Stack result sets on top of each other.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 20 },
  { slug: 'string-functions', order: 9, title: 'String Functions', blurb: 'Transform and clean text inside queries.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 25 },
  { slug: 'case', order: 10, title: 'CASE Statements', blurb: 'Add conditional logic to your results.', difficulty: 'intermediate', engine: 'sqlite', kind: 'lesson', estMinutes: 25 },
  { slug: 'subqueries', order: 11, title: 'Subqueries', blurb: 'Use one query as input to another.', difficulty: 'advanced', engine: 'sqlite', kind: 'lesson', estMinutes: 30 },
  { slug: 'window-functions', order: 12, title: 'Window Functions', blurb: 'Rank, run totals, and compare across rows.', difficulty: 'advanced', engine: 'sqlite', kind: 'lesson', estMinutes: 40 },
  { slug: 'ctes', order: 13, title: 'Common Table Expressions (CTEs)', blurb: 'Name intermediate results for readable queries.', difficulty: 'advanced', engine: 'sqlite', kind: 'lesson', estMinutes: 30 },
  { slug: 'temp-tables', order: 14, title: 'Temporary Tables', blurb: 'Stage data within a session.', difficulty: 'advanced', engine: 'sqlite', kind: 'lesson', estMinutes: 25 },
  { slug: 'stored-procedures', order: 15, title: 'Stored Procedures', blurb: 'Package reusable SQL routines.', difficulty: 'advanced', engine: 'mysql-readonly', kind: 'lesson', estMinutes: 30 },
  { slug: 'triggers-events', order: 16, title: 'Triggers and Events', blurb: 'Run SQL automatically on data changes or a schedule.', difficulty: 'advanced', engine: 'mysql-readonly', kind: 'lesson', estMinutes: 30 },
  { slug: 'data-cleaning', order: 17, title: 'Data Cleaning Project', blurb: 'Turn a messy real-world dataset into analysis-ready data.', difficulty: 'advanced', engine: 'sqlite', kind: 'project', estMinutes: 90 },
  { slug: 'eda', order: 18, title: 'Exploratory Data Analysis Project', blurb: 'Answer real business questions with SQL.', difficulty: 'advanced', engine: 'sqlite', kind: 'project', estMinutes: 90 },
];

export const getModule = (slug: string) =>
  CURRICULUM.find((m) => m.slug === slug);

export const TOTAL_MODULES = CURRICULUM.length;
