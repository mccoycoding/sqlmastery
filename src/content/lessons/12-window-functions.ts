import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 12 — Window Functions. Ranking, running totals, row-to-row comparisons. */
export const windowFunctionsLesson: Lesson = {
  slug: 'window-functions',

  content: [
    { kind: 'paragraph', text: 'Window functions are the feature that turns SQL from "summarize data" into "analyze data." They let you compute across a set of rows **related to the current row** — a rank, a running total, a comparison to the previous row — **without collapsing** those rows the way `GROUP BY` does. You keep every row *and* get the aggregate alongside it. This is the single biggest level-up in analytical SQL.' },

    { kind: 'heading', text: 'The key difference from GROUP BY' },
    { kind: 'paragraph', text: '`GROUP BY` reduces many rows to one per group — you lose the individual rows. A window function computes a value **for each row** while still returning all of them. Same aggregate math, but the detail rows survive.' },
    { kind: 'diagram-table', name: 'GROUP BY: 20 rows → 7 summary rows', columns: [{ name: 'genre' }, { name: 'avg_rating' }], rows: [['Sci-Fi', 8.15], ['Thriller', 8.04]], caption: 'GROUP BY collapses detail away.' },
    { kind: 'diagram-table', name: 'WINDOW: 20 rows → 20 rows (+ computed column)', columns: [{ name: 'title' }, { name: 'genre' }, { name: 'genre_avg' }], rows: [['Dune', 'Sci-Fi', 8.15], ['Arrival', 'Sci-Fi', 8.15]], caption: 'A window function keeps every row and attaches the aggregate.' },

    { kind: 'heading', text: 'The OVER() clause' },
    { kind: 'paragraph', text: 'Any aggregate becomes a window function by adding `OVER (...)`. An empty `OVER ()` means "the window is the entire result set" — so the aggregate is computed over everything, but shown on every row:' },
    { kind: 'code', sql: 'SELECT title, rating,\n       ROUND(AVG(rating) OVER (), 2) AS overall_avg\nFROM films;', title: 'Overall average, attached to every row' },
    { kind: 'paragraph', text: 'Every film keeps its own rating *and* sees the overall average beside it — impossible with plain `GROUP BY`. The `OVER ()` is what makes `AVG` a window function instead of a collapsing aggregate.' },

    { kind: 'heading', text: 'PARTITION BY: windows within groups' },
    { kind: 'paragraph', text: '`PARTITION BY` splits the rows into independent windows — like `GROUP BY`, but the rows stay. The function restarts for each partition. "Each film\u2019s rating vs its own genre\u2019s average":' },
    { kind: 'code', sql: 'SELECT title, genre, rating,\n       ROUND(AVG(rating) OVER (PARTITION BY genre), 2) AS genre_avg\nFROM films\nORDER BY genre, rating DESC;', title: 'Per-genre average on every row' },
    { kind: 'callout', tone: 'tip', title: 'PARTITION BY vs GROUP BY', text: 'They express the same grouping idea. `GROUP BY` returns one row per group; `PARTITION BY` returns every row with the group\u2019s value attached. If you need the detail rows, you need a window function.' },

    { kind: 'heading', text: 'Ranking functions: ROW_NUMBER, RANK, DENSE_RANK' },
    { kind: 'paragraph', text: 'These assign a position to each row within its window, ordered by something you choose with `ORDER BY` inside `OVER`.' },
    { kind: 'list', ordered: false, items: [
      '`ROW_NUMBER()` — a unique sequential number (1, 2, 3, 4), even for ties.',
      '`RANK()` — ties share a rank, then it **skips** (1, 2, 2, 4).',
      '`DENSE_RANK()` — ties share a rank, **no gaps** (1, 2, 2, 3).',
    ] },
    { kind: 'code', sql: 'SELECT title, genre, rating,\n       ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC) AS rn,\n       RANK()       OVER (PARTITION BY genre ORDER BY rating DESC) AS rnk,\n       DENSE_RANK() OVER (PARTITION BY genre ORDER BY rating DESC) AS dense\nFROM films\nORDER BY genre, rating DESC;', title: 'Three ranking functions side by side' },
    { kind: 'callout', tone: 'info', title: 'The "top N per group" recipe', text: 'Ranking within a partition is *the* way to get "the top film in each genre" or "the 3 most recent orders per customer." Rank inside the window, then filter to the ranks you want — which needs a subquery or CTE wrapper, since you cannot filter on a window function directly in WHERE (it is computed too late).' },
    { kind: 'code', sql: '-- Top-rated film in each genre\nSELECT genre, title, rating FROM (\n  SELECT title, genre, rating,\n         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC) AS rn\n  FROM films\n) ranked\nWHERE rn = 1\nORDER BY rating DESC;', title: 'Filter on the rank via a wrapper' },

    { kind: 'heading', text: 'Running totals and moving windows' },
    { kind: 'paragraph', text: 'Add `ORDER BY` inside `OVER` to an aggregate and it becomes a **running** calculation — it accumulates row by row in that order. A cumulative box-office total by release year:' },
    { kind: 'code', sql: 'SELECT title, release_year, box_office_m,\n       ROUND(SUM(box_office_m) OVER (ORDER BY release_year, id), 1) AS running_total\nFROM films\nWHERE box_office_m IS NOT NULL\nORDER BY release_year, id;', title: 'Cumulative revenue over time' },
    { kind: 'paragraph', text: 'Each row\u2019s `running_total` is the sum of all box office up to and including that row, in the specified order. Adding a `PARTITION BY` would restart the running total for each partition (e.g. per country).' },

    { kind: 'heading', text: 'LAG and LEAD: peek at other rows' },
    { kind: 'paragraph', text: '`LAG` looks at a **previous** row; `LEAD` at a **following** row. Perfect for row-to-row change: "how did each film\u2019s rating compare to the previous release?"' },
    { kind: 'code', sql: 'SELECT title, release_year, rating,\n       LAG(rating) OVER (ORDER BY release_year, id) AS prev_rating,\n       ROUND(rating - LAG(rating) OVER (ORDER BY release_year, id), 2) AS change\nFROM films\nORDER BY release_year, id;', title: 'Compare each film to the one before it' },
    { kind: 'paragraph', text: '`LAG(rating)` returns the prior row\u2019s rating (NULL for the very first row, which has nothing before it). Subtracting gives the change. `LAG(col, 2)` would look two rows back; `LEAD` looks forward instead.' },

    { kind: 'heading', text: 'Execution timing (why you can\u2019t filter on them in WHERE)' },
    { kind: 'paragraph', text: 'Window functions run **after** `WHERE`, `GROUP BY`, and `HAVING` — near the end, just before `ORDER BY`. That is why you cannot reference a window result in `WHERE`: it does not exist yet. Wrap the query in a subquery/CTE and filter the outer level, as shown in the top-N recipe.' },
    { kind: 'diagram-flow', activeStep: 'SELECT', caption: 'Window functions compute during SELECT — after filtering/grouping, so WHERE can\u2019t see them.' },

    { kind: 'heading', text: 'Common mistakes & performance' },
    { kind: 'list', ordered: false, items: [
      '**Filtering a window result in `WHERE`** — impossible; use a wrapping subquery or CTE.',
      '**Forgetting `ORDER BY` inside `OVER`** for ranking or running totals — without it, "position" and "cumulative" are undefined.',
      '**Confusing RANK and DENSE_RANK** — RANK leaves gaps after ties; DENSE_RANK does not.',
      '**Non-deterministic ordering** — add a tiebreaker (like `, id`) so results are stable across runs.',
      'Window functions can be heavy on large data, but are usually far faster than the correlated-subquery alternatives they replace.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Top-N per group: best-selling product per category, latest order per customer.',
      'Running totals and cumulative metrics for finance and growth dashboards.',
      'Period-over-period change with LAG/LEAD (month-over-month, day-over-day).',
      'Percentiles, deduplication (keep ROW_NUMBER() = 1), and moving averages.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Rank films within each genre by rating
SELECT genre, title, rating,
       RANK() OVER (PARTITION BY genre ORDER BY rating DESC) AS rank_in_genre
FROM films
ORDER BY genre, rank_in_genre;`,
    solution: `SELECT genre, title, rating
FROM (
  SELECT title, genre, rating,
         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC) AS rn
  FROM films
) ranked
WHERE rn = 1
ORDER BY rating DESC;`,
  },

  exercises: [
    {
      id: 'win-e1', difficulty: 'easy',
      objective: 'Show every film\u2019s `title`, `rating`, and the overall average rating (`overall_avg`, 2 dp) on each row using a window function.',
      starter: 'SELECT title, rating\nFROM films;',
      hints: ['Turn AVG into a window function with `OVER ()`.', 'Wrap in ROUND(..., 2).'],
      solution: 'SELECT title, rating,\n       ROUND(AVG(rating) OVER (), 2) AS overall_avg\nFROM films;',
      explanation: 'Empty OVER () makes AVG span the whole result while keeping every row, so the overall average appears on each.',
    },
    {
      id: 'win-e2', difficulty: 'easy',
      objective: 'Number the films from highest to lowest rating with `ROW_NUMBER()`. Show `title`, `rating`, and `rn`.',
      starter: 'SELECT title, rating\nFROM films;',
      hints: ['Use `ROW_NUMBER() OVER (ORDER BY rating DESC)`.', 'Alias it `rn`.'],
      solution: 'SELECT title, rating,\n       ROW_NUMBER() OVER (ORDER BY rating DESC) AS rn\nFROM films\nORDER BY rn;',
      explanation: 'ROW_NUMBER assigns 1,2,3… by the ORDER BY inside OVER, giving each film a unique rank position.',
    },
    {
      id: 'win-m1', difficulty: 'medium',
      objective: 'Within each `genre`, rank films by rating (highest = 1) using `RANK()`. Show `genre`, `title`, `rating`, `rnk`, ordered by genre then rank.',
      starter: 'SELECT genre, title, rating\nFROM films;',
      hints: ['Partition by genre so ranking restarts per genre.', '`RANK() OVER (PARTITION BY genre ORDER BY rating DESC)`.'],
      solution: 'SELECT genre, title, rating,\n       RANK() OVER (PARTITION BY genre ORDER BY rating DESC) AS rnk\nFROM films\nORDER BY genre, rnk;',
      explanation: 'PARTITION BY genre creates a separate ranking window per genre; RANK orders films within each by rating.',
    },
    {
      id: 'win-m2', difficulty: 'medium',
      objective: 'Show each film\u2019s `rating`, the **previous** film\u2019s rating by release order (`prev`), using LAG. Order by release_year then id.',
      starter: 'SELECT title, release_year, rating\nFROM films;',
      hints: ['`LAG(rating) OVER (ORDER BY release_year, id)` returns the prior row\u2019s rating.', 'Include a tiebreaker (id) for stable order.'],
      solution: 'SELECT title, release_year, rating,\n       LAG(rating) OVER (ORDER BY release_year, id) AS prev\nFROM films\nORDER BY release_year, id;',
      explanation: 'LAG peeks one row back in the specified order; the earliest film has no predecessor, so its prev is NULL.',
    },
    {
      id: 'win-h1', difficulty: 'hard',
      objective: 'Return only the **top-rated film in each genre**. Show `genre`, `title`, `rating`. (Rank inside a subquery, then filter to rank 1.)',
      starter: 'SELECT genre, title, rating\nFROM films;',
      hints: ['Inside a derived table, add `ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC) AS rn`.', 'In the outer query, keep `WHERE rn = 1`.', 'You cannot filter the window result directly in WHERE — hence the wrapper.'],
      solution: 'SELECT genre, title, rating\nFROM (\n  SELECT genre, title, rating,\n         ROW_NUMBER() OVER (PARTITION BY genre ORDER BY rating DESC) AS rn\n  FROM films\n) t\nWHERE rn = 1\nORDER BY rating DESC;',
      explanation: 'Ranking per genre in the subquery lets the outer query keep only rn = 1 — the single best film in each genre.',
    },
    {
      id: 'win-h2', difficulty: 'hard',
      objective: 'Compute a **running total** of box office by release order, restarting per `country`. Show `country`, `title`, `release_year`, `box_office_m`, and `running_total` (1 dp). Ignore NULL box office.',
      starter: 'SELECT country, title, release_year, box_office_m\nFROM films\nWHERE box_office_m IS NOT NULL;',
      hints: ['`SUM(box_office_m) OVER (PARTITION BY country ORDER BY release_year, id)`.', 'PARTITION BY country restarts the total per country.', 'ROUND to 1 decimal; order by country then release order.'],
      solution: 'SELECT country, title, release_year, box_office_m,\n       ROUND(SUM(box_office_m) OVER (PARTITION BY country ORDER BY release_year, id), 1) AS running_total\nFROM films\nWHERE box_office_m IS NOT NULL\nORDER BY country, release_year, id;',
      explanation: 'The windowed SUM with an ORDER BY accumulates box office row by row; PARTITION BY country makes the running total reset for each country.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'win-q1', question: 'How do window functions differ from GROUP BY?', options: ['They are identical', 'They compute across related rows without collapsing them', 'They only work on text', 'They remove all rows'], correctIndex: 1, explanation: 'Window functions keep every row while attaching an aggregate, unlike GROUP BY which collapses groups.' },
      { id: 'win-q2', question: 'What does an empty `OVER ()` mean?', options: ['An error', 'The window is the entire result set', 'One row only', 'The current row only'], correctIndex: 1, explanation: 'OVER () with nothing inside spans all rows, computing the aggregate over everything.' },
      { id: 'win-q3', question: 'What does PARTITION BY do?', options: ['Sorts rows', 'Splits rows into independent windows the function restarts for', 'Filters rows', 'Deletes duplicates'], correctIndex: 1, explanation: 'PARTITION BY divides rows into groups (like GROUP BY) but keeps the rows; the function restarts per partition.' },
      { id: 'win-q4', question: 'For ratings 8.7, 8.5, 8.5, 8.4, what does RANK() give?', options: ['1,2,3,4', '1,2,2,3', '1,2,2,4', '1,1,2,3'], correctIndex: 2, explanation: 'RANK shares 2 for the tie then skips to 4. DENSE_RANK would give 1,2,2,3.' },
      { id: 'win-q5', question: 'Why can\u2019t you filter a window function in WHERE?', options: ['It is too slow', 'Window functions are computed after WHERE, so they do not exist yet', 'They are text only', 'You can'], correctIndex: 1, explanation: 'Windows run during SELECT, after WHERE; wrap the query and filter at the outer level.' },
      { id: 'win-q6', question: 'What does `LAG(x) OVER (ORDER BY d)` return?', options: ['The next row\u2019s x', 'The previous row\u2019s x in order d', 'The max x', 'The average x'], correctIndex: 1, explanation: 'LAG returns the prior row\u2019s value in the specified order (NULL for the first row).' },
    ],
    challenges: [
      { id: 'win-c1', prompt: 'Show `title`, `rating`, and a `rn` ranking all films by rating descending with ROW_NUMBER.', solution: 'SELECT title, rating, ROW_NUMBER() OVER (ORDER BY rating DESC) AS rn FROM films ORDER BY rn;', hint: 'ROW_NUMBER() OVER (ORDER BY rating DESC).' },
      { id: 'win-c2', prompt: 'Within each genre, show `genre`, `title`, `rating`, and `dr` = DENSE_RANK by rating desc.', solution: 'SELECT genre, title, rating, DENSE_RANK() OVER (PARTITION BY genre ORDER BY rating DESC) AS dr FROM films ORDER BY genre, dr;', hint: 'PARTITION BY genre, ORDER BY rating DESC inside DENSE_RANK().' },
    ],
  },

  summary: {
    takeaways: [
      'Window functions compute across related rows *without* collapsing them.',
      '`OVER ()` = whole result; `OVER (PARTITION BY x)` = per-group windows that keep rows.',
      '`ROW_NUMBER`/`RANK`/`DENSE_RANK` differ in how they handle ties.',
      'Add `ORDER BY` in `OVER` for running totals and LAG/LEAD comparisons.',
      'Windows run after WHERE — filter their results via a wrapping subquery/CTE.',
    ],
    cheatSheet: [
      { syntax: 'AVG(x) OVER ()', meaning: 'Aggregate over all rows, shown per row.' },
      { syntax: 'AVG(x) OVER (PARTITION BY g)', meaning: 'Per-group aggregate, rows preserved.' },
      { syntax: 'ROW_NUMBER() OVER (ORDER BY x)', meaning: 'Unique 1,2,3… position.' },
      { syntax: 'RANK() / DENSE_RANK()', meaning: 'Tie-aware ranks (with / without gaps).' },
      { syntax: 'SUM(x) OVER (ORDER BY d)', meaning: 'Running total in order d.' },
      { syntax: 'LAG(x) / LEAD(x) OVER (ORDER BY d)', meaning: 'Previous / next row\u2019s value.' },
    ],
    mistakes: [
      'Trying to filter a window result in `WHERE` (wrap it in a subquery/CTE instead).',
      'Omitting `ORDER BY` inside `OVER` for ranking or running totals.',
      'Confusing `RANK` (gaps after ties) with `DENSE_RANK` (no gaps).',
      'Unstable output from ties — add a tiebreaker column to the ordering.',
    ],
    bestPractices: [
      'Use PARTITION BY to compute per-group metrics while keeping detail rows.',
      'Add a deterministic tiebreaker (e.g. an id) to ORDER BY for stable results.',
      'Prefer window functions over correlated subqueries for top-N and running metrics.',
      'Filter window results at an outer query level via a subquery or CTE.',
    ],
  },
};
