import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 6 — LIMIT and Aliasing. Capping result rows + naming things clearly. */
export const limitAliasingLesson: Lesson = {
  slug: 'limit-aliasing',

  content: [
    { kind: 'paragraph', text: 'Two small but constantly-used tools. `LIMIT` caps how many rows come back — essential for "top 10" queries and for peeking at big tables. **Aliasing** gives columns and tables short, readable names. Neither is complicated, but using them well makes queries faster to run and far easier to read.' },

    { kind: 'heading', text: 'LIMIT: capping the result' },
    { kind: 'code', sql: 'SELECT title, rating\nFROM films\nORDER BY rating DESC\nLIMIT 5;', title: 'Top 5 highest-rated films' },
    { kind: 'paragraph', text: '`LIMIT n` returns at most `n` rows. It runs **last**, after ordering — so `ORDER BY ... LIMIT 5` reliably gives you "the top 5." Without an `ORDER BY`, `LIMIT` returns *some* 5 rows with no guarantee which, which is rarely what you want.' },
    { kind: 'callout', tone: 'warning', title: 'LIMIT without ORDER BY is a coin flip', text: 'The database may return any rows in any order. Always pair `LIMIT` with `ORDER BY` when the identity of the rows matters — which is almost always for a "top N" query.' },

    { kind: 'heading', text: 'OFFSET: skipping rows (pagination)' },
    { kind: 'code', sql: 'SELECT title, rating\nFROM films\nORDER BY rating DESC\nLIMIT 5 OFFSET 5;', title: 'Rows 6–10 (the "second page")' },
    { kind: 'paragraph', text: '`OFFSET n` skips the first `n` rows before applying `LIMIT`. `LIMIT 5 OFFSET 5` skips the top 5 and returns the next 5 — the classic recipe for paginated results.' },
    { kind: 'callout', tone: 'info', title: 'Dialect note', text: 'SQLite and MySQL both support `LIMIT n OFFSET m`. MySQL also allows the older `LIMIT m, n` form (offset first). PostgreSQL and SQL Server use different syntax (`FETCH`/`TOP`). We use the `LIMIT ... OFFSET ...` form here — the most portable.' },

    { kind: 'heading', text: 'Column aliases with AS' },
    { kind: 'paragraph', text: 'An alias renames a column *in the output*. It is essential for computed columns (which otherwise get an ugly expression as their header) and useful for clarity.' },
    { kind: 'code', sql: "SELECT title,\n       box_office_m AS revenue_millions,\n       runtime_min / 60.0 AS runtime_hours\nFROM films;", title: 'Readable output headers' },
    { kind: 'paragraph', text: 'The `AS` keyword is actually **optional** — `box_office_m revenue_millions` works too — but writing `AS` is clearer and strongly recommended. If an alias contains spaces, wrap it in double quotes: `AS "Revenue (M)"`.' },

    { kind: 'heading', text: 'Where aliases can and cannot be used' },
    { kind: 'paragraph', text: 'This trips people up, and it comes straight from execution order. A column alias defined in `SELECT` **can** be used in `ORDER BY` (which runs after SELECT), but **cannot** be used in `WHERE` or `GROUP BY` (which run before SELECT).' },
    { kind: 'diagram-flow', activeStep: 'ORDER BY', caption: 'SELECT assigns aliases; only ORDER BY (which runs after) can see them.' },
    { kind: 'code', sql: "-- OK: ORDER BY sees the alias\nSELECT rating * 10 AS score FROM films ORDER BY score DESC;\n\n-- NOT OK: WHERE runs before SELECT\nSELECT rating * 10 AS score FROM films WHERE score > 80;", title: 'Alias visibility' },

    { kind: 'heading', text: 'Table aliases' },
    { kind: 'paragraph', text: 'You can also alias **tables** — short nicknames that make queries (especially joins, coming soon) much less verbose. Assign one right after the table name:' },
    { kind: 'code', sql: 'SELECT f.title, f.rating\nFROM films AS f\nWHERE f.rating > 8\nORDER BY f.rating DESC;', title: 'films aliased as f' },
    { kind: 'paragraph', text: 'Here `films AS f` lets you write `f.title` instead of `films.title`. With a single table it is optional, but once you join multiple tables, short aliases like `f`, `c`, `o` keep queries readable. (The `AS` is optional for tables too — `films f` works.)' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      '"Top 10 customers by spend" → `ORDER BY spend DESC LIMIT 10`.',
      'Pagination in an app → `LIMIT page_size OFFSET page_size * page_number`.',
      'Peeking at an unfamiliar table → `SELECT * FROM t LIMIT 20`.',
      'Clean report headers → aliasing raw column names to friendly labels.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Top 5 films by box office, with a friendly header
SELECT title,
       box_office_m AS revenue_millions
FROM films
ORDER BY box_office_m DESC
LIMIT 5;`,
    solution: `SELECT f.title,
       f.genre,
       f.box_office_m AS revenue_m
FROM films AS f
WHERE f.box_office_m IS NOT NULL
ORDER BY f.box_office_m DESC
LIMIT 3 OFFSET 3;`,
  },

  exercises: [
    {
      id: 'lim-e1', difficulty: 'easy',
      objective: 'Show the 3 highest-rated films (`title`, `rating`).',
      starter: 'SELECT title, rating\nFROM films\nORDER BY rating DESC;',
      hints: ['Add `LIMIT 3` at the end.', 'Keep the ORDER BY so you get the *top* 3.'],
      solution: 'SELECT title, rating\nFROM films\nORDER BY rating DESC\nLIMIT 3;',
      explanation: 'ORDER BY sorts best-first, then LIMIT 3 keeps only the top three.',
    },
    {
      id: 'lim-e2', difficulty: 'easy',
      objective: 'Show each film\'s `title` and its `box_office_m` renamed to `revenue`.',
      starter: 'SELECT title, box_office_m\nFROM films;',
      hints: ['Use `AS` to rename the column.', '`box_office_m AS revenue`.'],
      solution: 'SELECT title, box_office_m AS revenue\nFROM films;',
      explanation: 'The alias `revenue` replaces the raw column name in the output header.',
    },
    {
      id: 'lim-m1', difficulty: 'medium',
      objective: 'Return the **second-highest-rated** film only (skip the top one). Show `title` and `rating`.',
      starter: 'SELECT title, rating\nFROM films\nORDER BY rating DESC;',
      hints: ['Skip 1 row, then take 1.', 'Use `LIMIT 1 OFFSET 1`.'],
      solution: 'SELECT title, rating\nFROM films\nORDER BY rating DESC\nLIMIT 1 OFFSET 1;',
      explanation: 'OFFSET 1 skips the top film; LIMIT 1 then returns the single next one — the runner-up.',
    },
    {
      id: 'lim-m2', difficulty: 'medium',
      objective: 'Show a computed column `hours` = runtime in hours (1 decimal), for the 5 longest films. Show `title` and `hours`.',
      starter: 'SELECT title, runtime_min\nFROM films;',
      hints: ['runtime_min / 60.0 gives hours; wrap in ROUND(..., 1).', 'Alias it `AS hours`.', 'ORDER BY runtime_min DESC, then LIMIT 5.'],
      solution: 'SELECT title,\n       ROUND(runtime_min / 60.0, 1) AS hours\nFROM films\nORDER BY runtime_min DESC\nLIMIT 5;',
      explanation: 'The expression converts minutes to hours and is aliased `hours`; sorting by runtime and limiting to 5 yields the longest films.',
    },
    {
      id: 'lim-h1', difficulty: 'hard',
      objective: 'Using a table alias `f`, return the 3rd–4th most recent films (skip the 2 newest). Show `f.title` and `f.release_year`.',
      starter: 'SELECT title, release_year\nFROM films;',
      hints: ['Alias the table: `FROM films AS f`.', 'Newest first: `ORDER BY f.release_year DESC`.', 'Skip 2, take 2: `LIMIT 2 OFFSET 2`.'],
      solution: 'SELECT f.title, f.release_year\nFROM films AS f\nORDER BY f.release_year DESC\nLIMIT 2 OFFSET 2;',
      explanation: 'The table alias `f` qualifies the columns; ordering newest-first with OFFSET 2 skips the two most recent, and LIMIT 2 returns the next pair.',
    },
    {
      id: 'lim-h2', difficulty: 'hard',
      objective: 'Show the top 3 films by a computed `value_score` = rating × box_office_m (ignore films with unknown box office). Show `title` and the score (1 decimal, aliased `value_score`).',
      starter: 'SELECT title, rating, box_office_m\nFROM films;',
      hints: ['Compute `rating * box_office_m` and alias it.', 'Exclude NULL box office with WHERE.', 'ORDER BY the raw expression (aliases are fine in ORDER BY) DESC, LIMIT 3.'],
      solution: 'SELECT title,\n       ROUND(rating * box_office_m, 1) AS value_score\nFROM films\nWHERE box_office_m IS NOT NULL\nORDER BY value_score DESC\nLIMIT 3;',
      explanation: 'The score multiplies quality by revenue; WHERE removes rows that would produce NULL; ORDER BY can use the alias since it runs after SELECT, and LIMIT 3 keeps the top three.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'lim-q1', question: 'What does `LIMIT 10` do?', options: ['Returns rows 10 onward', 'Returns at most 10 rows', 'Requires exactly 10 rows', 'Limits columns to 10'], correctIndex: 1, explanation: 'LIMIT n caps the result at n rows (fewer if the query produces fewer).' },
      { id: 'lim-q2', question: 'Why pair LIMIT with ORDER BY for a "top N" query?', options: ['It runs faster', 'Without ordering, which rows you get is not guaranteed', 'LIMIT requires ORDER BY', 'To avoid errors'], correctIndex: 1, explanation: 'LIMIT just takes the first n rows of whatever order exists; only ORDER BY makes that order meaningful.' },
      { id: 'lim-q3', question: 'What does `LIMIT 5 OFFSET 10` return?', options: ['First 5 rows', 'Rows 11–15', 'Rows 5–10', 'Last 5 rows'], correctIndex: 1, explanation: 'OFFSET 10 skips the first 10 rows; LIMIT 5 then returns the next 5 (rows 11–15).' },
      { id: 'lim-q4', question: 'What does `AS` do in `SELECT x AS y`?', options: ['Casts x to y', 'Renames the output column to y', 'Filters by y', 'Sorts by y'], correctIndex: 1, explanation: 'AS assigns an alias — a display name — to the column or expression.' },
      { id: 'lim-q5', question: 'A SELECT alias can be used in which clause?', options: ['WHERE', 'GROUP BY', 'ORDER BY', 'All of them'], correctIndex: 2, explanation: 'Only ORDER BY runs after SELECT, so only it can see aliases. WHERE and GROUP BY run earlier.' },
      { id: 'lim-q6', question: 'What is a table alias mainly for?', options: ['Renaming the table permanently', 'Short qualifiers like f.title, especially in joins', 'Sorting tables', 'Nothing useful'], correctIndex: 1, explanation: 'A table alias is a short nickname (e.g. f) used to qualify columns concisely, invaluable once joins are involved.' },
    ],
    challenges: [
      { id: 'lim-c1', prompt: 'Return the single highest-grossing film: `title` and `box_office_m`, ignoring NULLs.', solution: 'SELECT title, box_office_m FROM films WHERE box_office_m IS NOT NULL ORDER BY box_office_m DESC LIMIT 1;', hint: 'Filter out NULLs, order descending, LIMIT 1.' },
      { id: 'lim-c2', prompt: 'Return films ranked 2nd through 4th by rating (skip the top film): `title`, `rating`.', solution: 'SELECT title, rating FROM films ORDER BY rating DESC LIMIT 3 OFFSET 1;', hint: 'OFFSET 1 to skip the best, LIMIT 3 for the next three.' },
    ],
  },

  summary: {
    takeaways: [
      '`LIMIT n` caps the result to n rows; it runs last.',
      'Pair `LIMIT` with `ORDER BY` for meaningful "top N" results.',
      '`OFFSET m` skips m rows first — the basis of pagination.',
      '`AS` aliases columns and tables for readable output and concise queries.',
      'Aliases work in `ORDER BY` but not in `WHERE`/`GROUP BY` (execution order).',
    ],
    cheatSheet: [
      { syntax: 'LIMIT 10', meaning: 'Return at most 10 rows.' },
      { syntax: 'LIMIT 10 OFFSET 20', meaning: 'Skip 20 rows, then return 10 (pagination).' },
      { syntax: 'col AS name', meaning: 'Rename a column in the output.' },
      { syntax: 'FROM t AS x', meaning: 'Give table `t` the short alias `x`.' },
      { syntax: 'ORDER BY alias', meaning: 'Sorting can reference a SELECT alias.' },
    ],
    mistakes: [
      'Using `LIMIT` without `ORDER BY` and assuming you get the "top" rows.',
      'Trying to reference a SELECT alias in `WHERE` or `GROUP BY`, which fails.',
      'Forgetting that `OFFSET` counts rows skipped, not the page number directly.',
    ],
    bestPractices: [
      'Always order before you limit when the specific rows matter.',
      'Use clear column aliases so result headers are self-documenting.',
      'Adopt short table aliases (`f`, `c`, `o`) to keep multi-table queries readable.',
      'For pagination, compute `OFFSET = page_size × page_index` consistently.',
    ],
  },
};
