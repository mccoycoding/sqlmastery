import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 10 — CASE Statements. Conditional logic inside queries. */
export const caseLesson: Lesson = {
  slug: 'case',

  content: [
    { kind: 'paragraph', text: 'Sometimes you need a query to make a **decision** row by row: label each film "Hit" or "Flop" based on its box office, bucket ratings into tiers, or turn codes into readable words. `CASE` is SQL\u2019s if/then/else — it evaluates conditions and returns a different value depending on which one is true.' },

    { kind: 'heading', text: 'The searched CASE form' },
    { kind: 'paragraph', text: 'The most flexible form lists conditions in order; the first one that is true wins, and its `THEN` value is returned. `ELSE` is the fallback when none match.' },
    { kind: 'code', sql: "SELECT title, rating,\n       CASE\n         WHEN rating >= 8.5 THEN 'Excellent'\n         WHEN rating >= 8.0 THEN 'Great'\n         WHEN rating >= 7.5 THEN 'Good'\n         ELSE 'Average'\n       END AS tier\nFROM films;", title: 'Bucket ratings into tiers' },
    { kind: 'paragraph', text: 'The conditions are checked **top to bottom**, and evaluation stops at the first match. That ordering matters: a film rated 8.6 matches the first `WHEN` and never reaches the others.' },
    { kind: 'callout', tone: 'danger', title: 'Order your conditions carefully', text: 'Because the first true branch wins, put the most specific/highest thresholds first. If you wrote `WHEN rating >= 7.5` before `WHEN rating >= 8.5`, every good film would be labeled the same — the stricter test would never be reached.' },

    { kind: 'heading', text: 'The simple CASE form' },
    { kind: 'paragraph', text: 'When you are comparing one expression against fixed values, a shorter form reads nicely:' },
    { kind: 'code', sql: "SELECT title, genre,\n       CASE genre\n         WHEN 'Sci-Fi'    THEN 'Speculative'\n         WHEN 'Animation' THEN 'Family'\n         WHEN 'Thriller'  THEN 'Suspense'\n         ELSE 'Other'\n       END AS category_group\nFROM films;", title: 'Map genres to broader groups' },
    { kind: 'callout', tone: 'info', title: 'Which form to use', text: 'Use the **simple** form (`CASE col WHEN value …`) for equality checks against one column. Use the **searched** form (`CASE WHEN condition …`) for ranges, multiple columns, or anything beyond simple equality. The searched form can do everything; the simple form is just tidier for its narrow case.' },

    { kind: 'heading', text: 'What happens with no ELSE' },
    { kind: 'paragraph', text: 'If you omit `ELSE` and no condition matches, `CASE` returns `NULL`. That is sometimes what you want, but often a silent source of unexpected NULLs — include an explicit `ELSE` unless you truly intend NULL for unmatched rows.' },

    { kind: 'heading', text: 'CASE inside aggregates: conditional counting' },
    { kind: 'paragraph', text: 'A powerful pattern: put `CASE` **inside** an aggregate to count or sum only rows meeting a condition. This lets one query produce several conditional metrics side by side — the SQL equivalent of a pivot.' },
    { kind: 'code', sql: "SELECT country,\n       COUNT(*) AS total,\n       SUM(CASE WHEN rating >= 8.0 THEN 1 ELSE 0 END) AS strong,\n       SUM(CASE WHEN rating <  8.0 THEN 1 ELSE 0 END) AS weak\nFROM films\nGROUP BY country;", title: 'Count strong vs weak films per country in one query' },
    { kind: 'paragraph', text: '`SUM(CASE WHEN … THEN 1 ELSE 0 END)` adds 1 for each matching row and 0 otherwise — effectively a filtered count. This is how you build cross-tab reports without multiple queries.' },
    { kind: 'callout', tone: 'tip', title: 'COUNT with CASE', text: 'You can also write `COUNT(CASE WHEN condition THEN 1 END)` — since COUNT ignores NULLs, omitting ELSE makes non-matching rows NULL and thus uncounted. Both patterns work; the `SUM(… 1 ELSE 0 …)` form is a bit more explicit.' },

    { kind: 'heading', text: 'CASE in ORDER BY: custom sort order' },
    { kind: 'paragraph', text: 'CASE can drive sorting too — useful for ordering by a custom priority rather than alphabetically:' },
    { kind: 'code', sql: "SELECT title, genre\nFROM films\nORDER BY CASE genre\n           WHEN 'Sci-Fi' THEN 1\n           WHEN 'Thriller' THEN 2\n           ELSE 3\n         END, title;", title: 'Sci-Fi first, then Thrillers, then the rest' },

    { kind: 'heading', text: 'Where CASE can be used' },
    { kind: 'list', ordered: false, items: [
      'In `SELECT` — to produce computed/labeled columns (most common).',
      'In `WHERE` — though often a plain condition is clearer.',
      'Inside aggregates — for conditional counts and sums.',
      'In `ORDER BY` and `GROUP BY` — for custom ordering and bucketed grouping.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Turning status codes or flags into human-readable labels.',
      'Bucketing continuous values into tiers (age groups, price bands, score grades).',
      'Building pivot-style reports with conditional aggregation.',
      'Applying business rules: discounts, categories, or routing based on data.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Label each film by rating tier
SELECT title, rating,
       CASE
         WHEN rating >= 8.5 THEN 'Excellent'
         WHEN rating >= 8.0 THEN 'Great'
         WHEN rating >= 7.5 THEN 'Good'
         ELSE 'Average'
       END AS tier
FROM films
ORDER BY rating DESC;`,
    solution: `SELECT country,
       COUNT(*) AS total,
       SUM(CASE WHEN box_office_m >= 300 THEN 1 ELSE 0 END) AS blockbusters,
       SUM(CASE WHEN box_office_m <  300 THEN 1 ELSE 0 END) AS modest
FROM films
GROUP BY country
ORDER BY total DESC;`,
  },

  exercises: [
    {
      id: 'case-e1', difficulty: 'easy',
      objective: "Label each film 'Long' if runtime_min >= 120, otherwise 'Short'. Show `title`, `runtime_min`, and the label as `length`.",
      starter: 'SELECT title, runtime_min\nFROM films;',
      hints: ['Use a searched CASE with one WHEN and an ELSE.', "`CASE WHEN runtime_min >= 120 THEN 'Long' ELSE 'Short' END AS length`."],
      solution: "SELECT title, runtime_min,\n       CASE WHEN runtime_min >= 120 THEN 'Long' ELSE 'Short' END AS length\nFROM films;",
      explanation: 'A single-condition CASE returns \u2018Long\u2019 when the runtime meets the threshold and falls back to \u2018Short\u2019 otherwise.',
    },
    {
      id: 'case-e2', difficulty: 'easy',
      objective: "Map each `genre` to a broader group: 'Animation' → 'Family', 'Sci-Fi' → 'Genre', everything else → 'Other'. Show `title`, `genre`, and `group`.",
      starter: 'SELECT title, genre\nFROM films;',
      hints: ['The simple CASE form fits equality checks: `CASE genre WHEN ... THEN ...`.', 'Include an ELSE for the fallback.'],
      solution: "SELECT title, genre,\n       CASE genre\n         WHEN 'Animation' THEN 'Family'\n         WHEN 'Sci-Fi' THEN 'Genre'\n         ELSE 'Other'\n       END AS \"group\"\nFROM films;",
      explanation: 'The simple CASE compares genre against listed values; unmatched genres fall to \u2018Other\u2019 via ELSE.',
    },
    {
      id: 'case-m1', difficulty: 'medium',
      objective: "Create a `decade_label` for each film: '90s' for the 1990s, '2000s', '2010s', '2020s'. Show `title`, `release_year`, `decade_label`.",
      starter: 'SELECT title, release_year\nFROM films;',
      hints: ['Use ranges in a searched CASE (BETWEEN or >= / <).', "e.g. `WHEN release_year BETWEEN 1990 AND 1999 THEN '90s'`.", 'Cover 2000s, 2010s, 2020s similarly.'],
      solution: "SELECT title, release_year,\n       CASE\n         WHEN release_year BETWEEN 1990 AND 1999 THEN '90s'\n         WHEN release_year BETWEEN 2000 AND 2009 THEN '2000s'\n         WHEN release_year BETWEEN 2010 AND 2019 THEN '2010s'\n         ELSE '2020s'\n       END AS decade_label\nFROM films;",
      explanation: 'Each WHEN maps a decade range to its label; the ELSE catches 2020 and later.',
    },
    {
      id: 'case-m2', difficulty: 'medium',
      objective: "Per `genre`, count how many films rate 8.0+ (`high`) versus below 8.0 (`low`), in one query. Show `genre`, `high`, `low`.",
      starter: 'SELECT genre\nFROM films\nGROUP BY genre;',
      hints: ['Use SUM(CASE WHEN rating >= 8.0 THEN 1 ELSE 0 END) for the high count.', 'Mirror it for the low count.', 'GROUP BY genre.'],
      solution: "SELECT genre,\n       SUM(CASE WHEN rating >= 8.0 THEN 1 ELSE 0 END) AS high,\n       SUM(CASE WHEN rating <  8.0 THEN 1 ELSE 0 END) AS low\nFROM films\nGROUP BY genre;",
      explanation: 'Conditional SUMs count rows meeting each rating condition within every genre group, producing a two-column breakdown.',
    },
    {
      id: 'case-h1', difficulty: 'hard',
      objective: "Compute, per `country`, the **share** of films that are 8.0+ as a percentage (`pct_high`, rounded to whole number). Show `country`, `films`, `pct_high`, highest share first.",
      starter: 'SELECT country, COUNT(*) AS films\nFROM films\nGROUP BY country;',
      hints: ['Numerator: SUM(CASE WHEN rating >= 8.0 THEN 1 ELSE 0 END).', 'Divide by COUNT(*), multiply by 100.0 (use a decimal to avoid integer division).', 'Wrap in ROUND(..., 0).'],
      solution: "SELECT country,\n       COUNT(*) AS films,\n       ROUND(100.0 * SUM(CASE WHEN rating >= 8.0 THEN 1 ELSE 0 END) / COUNT(*), 0) AS pct_high\nFROM films\nGROUP BY country\nORDER BY pct_high DESC;",
      explanation: 'The conditional SUM counts strong films; dividing by the total (times 100.0 for a real division) yields the percentage, rounded for display.',
    },
    {
      id: 'case-h2', difficulty: 'hard',
      objective: "Assign a letter grade and sort by it: 'A' if rating >= 8.5, 'B' if >= 8.0, 'C' if >= 7.5, else 'D'. Show `title`, `rating`, `grade`, ordered A→D then by rating desc within each grade.",
      starter: 'SELECT title, rating\nFROM films;',
      hints: ['Define the grade with a searched CASE (highest threshold first).', 'You can ORDER BY the same CASE expression, or reference the grade.', 'Add a secondary sort: `, rating DESC`.'],
      solution: "SELECT title, rating,\n       CASE\n         WHEN rating >= 8.5 THEN 'A'\n         WHEN rating >= 8.0 THEN 'B'\n         WHEN rating >= 7.5 THEN 'C'\n         ELSE 'D'\n       END AS grade\nFROM films\nORDER BY grade, rating DESC;",
      explanation: 'The CASE assigns a grade with the strictest threshold first; grades sort A\u2192D alphabetically, and rating DESC orders films within each grade.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'case-q1', question: 'How does CASE choose which value to return?', options: ['The last matching condition', 'The first condition that is true', 'A random match', 'All matches combined'], correctIndex: 1, explanation: 'CASE evaluates top to bottom and returns the THEN of the first true condition.' },
      { id: 'case-q2', question: 'What does CASE return if no condition matches and there is no ELSE?', options: ['0', 'Empty string', 'NULL', 'An error'], correctIndex: 2, explanation: 'With no matching branch and no ELSE, CASE yields NULL.' },
      { id: 'case-q3', question: 'Which form suits comparing one column against fixed values?', options: ['Searched CASE', 'Simple CASE (CASE col WHEN value)', 'Neither', 'Both are identical'], correctIndex: 1, explanation: 'The simple form CASE col WHEN value is the tidy choice for equality checks.' },
      { id: 'case-q4', question: 'What does `SUM(CASE WHEN cond THEN 1 ELSE 0 END)` compute?', options: ['A random total', 'A count of rows where cond is true', 'The sum of a column', 'Always the row count'], correctIndex: 1, explanation: 'It adds 1 per matching row and 0 otherwise, giving a conditional (filtered) count.' },
      { id: 'case-q5', question: 'Why does condition order matter in a searched CASE?', options: ['It does not', 'The first true branch wins, so broad conditions can shadow specific ones', 'Later branches run first', 'CASE sorts conditions'], correctIndex: 1, explanation: 'Because evaluation stops at the first true branch, a broad early condition can prevent stricter later ones from being reached.' },
      { id: 'case-q6', question: 'Can CASE be used in ORDER BY?', options: ['No', 'Yes, to define a custom sort order', 'Only in SELECT', 'Only with numbers'], correctIndex: 1, explanation: 'CASE in ORDER BY assigns sort keys, enabling custom (non-alphabetical) ordering.' },
    ],
    challenges: [
      { id: 'case-c1', prompt: "Show `title`, `box_office_m`, and a `verdict` column: 'Hit' if box_office_m >= 300, else 'Modest'. Ignore NULL box office.", solution: "SELECT title, box_office_m, CASE WHEN box_office_m >= 300 THEN 'Hit' ELSE 'Modest' END AS verdict FROM films WHERE box_office_m IS NOT NULL;", hint: 'Single-condition CASE with an ELSE; filter out NULLs.' },
      { id: 'case-c2', prompt: "Per genre, count films rated 8.5+ as `top`. Columns: `genre`, `top`. Show all genres.", solution: "SELECT genre, SUM(CASE WHEN rating >= 8.5 THEN 1 ELSE 0 END) AS top FROM films GROUP BY genre;", hint: 'Conditional SUM inside a GROUP BY genre.' },
    ],
  },

  summary: {
    takeaways: [
      '`CASE` is SQL\u2019s if/then/else, returning a value based on the first true condition.',
      'Searched form handles ranges/multiple columns; simple form suits equality on one column.',
      'No matching branch and no `ELSE` yields `NULL`.',
      'Condition order matters — the first true branch wins.',
      '`CASE` inside aggregates enables conditional counts/sums (pivot-style reports).',
    ],
    cheatSheet: [
      { syntax: 'CASE WHEN c THEN a ELSE b END', meaning: 'Searched form: first true condition wins.' },
      { syntax: 'CASE col WHEN v THEN a … END', meaning: 'Simple form: compare a column to values.' },
      { syntax: 'SUM(CASE WHEN c THEN 1 ELSE 0 END)', meaning: 'Conditional count of matching rows.' },
      { syntax: 'ORDER BY CASE … END', meaning: 'Custom sort order.' },
    ],
    mistakes: [
      'Ordering conditions so a broad one shadows stricter later ones.',
      'Omitting `ELSE` and getting unexpected NULLs for unmatched rows.',
      'Using integer division in percentage calculations — multiply by 100.0, not 100.',
      'Reaching for the simple form when the logic needs ranges (use the searched form).',
    ],
    bestPractices: [
      'Put the most specific/highest-threshold conditions first.',
      'Include an explicit `ELSE` unless NULL is genuinely intended.',
      'Use conditional aggregation to build multi-metric reports in one pass.',
      'Alias CASE columns clearly so the output explains itself.',
    ],
  },
};
