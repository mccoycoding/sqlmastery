import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 4 — GROUP BY. Aggregation over groups using the extended films set. */
export const groupByLesson: Lesson = {
  slug: 'group-by',

  content: [
    { kind: 'paragraph', text: 'So far every query returned rows that already existed in the table. `GROUP BY` does something different: it **collapses many rows into one row per group**, then lets you compute a summary for each group — a count, a total, an average. This is how you turn raw records into insight: "how many films per genre?", "average rating by director?"' },

    { kind: 'heading', text: 'The mental model' },
    { kind: 'paragraph', text: 'Imagine sorting the films into piles by genre — all Sci-Fi in one pile, all Thrillers in another. `GROUP BY genre` makes those piles. Then an **aggregate function** squeezes each pile down to a single number. You get one output row per pile.' },
    { kind: 'diagram-table', name: 'films → grouped by genre', columns: [{ name: 'genre' }, { name: 'film_count' }, { name: 'avg_rating' }], rows: [['Sci-Fi', 4, 8.15], ['Thriller', 5, 8.04], ['Animation', 4, 8.4]], caption: 'Many film rows collapse into one summary row per genre.' },

    { kind: 'heading', text: 'The aggregate functions' },
    { kind: 'list', ordered: false, items: [
      '`COUNT(*)` — number of rows in the group.',
      '`SUM(col)` — total of a numeric column.',
      '`AVG(col)` — average.',
      '`MIN(col)` / `MAX(col)` — smallest / largest.',
    ] },
    { kind: 'paragraph', text: 'Without a `GROUP BY`, an aggregate treats the **whole table** as one group:' },
    { kind: 'code', sql: 'SELECT COUNT(*) AS total_films,\n       AVG(rating) AS avg_rating\nFROM films;', title: 'One group: the entire table' },

    { kind: 'heading', text: 'Grouping by a column' },
    { kind: 'code', sql: 'SELECT genre,\n       COUNT(*) AS film_count,\n       ROUND(AVG(rating), 2) AS avg_rating\nFROM films\nGROUP BY genre;', title: 'One row per genre' },
    { kind: 'paragraph', text: 'The rule to internalize: every column in your `SELECT` must either be **in the `GROUP BY`**, or be **wrapped in an aggregate**. `genre` is grouped; `COUNT(*)` and `AVG(rating)` are aggregated. That is the whole contract.' },
    { kind: 'callout', tone: 'danger', title: 'The bare-column mistake', text: 'Selecting a column that is neither grouped nor aggregated — like `SELECT genre, title FROM films GROUP BY genre` — is a logic error. There are many titles per genre, so which one would it show? Most databases reject this; SQLite quietly picks an arbitrary row, which is worse because it hides the bug.' },

    { kind: 'heading', text: 'Grouping by multiple columns' },
    { kind: 'paragraph', text: 'List several columns to form groups from each unique combination:' },
    { kind: 'code', sql: 'SELECT country, genre,\n       COUNT(*) AS n\nFROM films\nGROUP BY country, genre\nORDER BY country, n DESC;', title: 'One row per (country, genre) pair' },

    { kind: 'heading', text: 'Where GROUP BY fits in execution order' },
    { kind: 'diagram-flow', activeStep: 'GROUP BY', caption: 'FROM → WHERE → GROUP BY → SELECT. Rows are filtered first, then grouped.' },
    { kind: 'paragraph', text: 'Because `WHERE` runs **before** `GROUP BY`, you can filter which rows enter the groups. This is the right place to remove rows you never want counted:' },
    { kind: 'code', sql: "SELECT director, COUNT(*) AS films\nFROM films\nWHERE country = 'USA'\nGROUP BY director;", title: 'Filter first, then group' },
    { kind: 'callout', tone: 'tip', title: 'WHERE vs HAVING (preview)', text: '`WHERE` filters individual rows *before* grouping. To filter *groups* by their aggregate (e.g. "only directors with 3+ films"), you need `HAVING` — that is the next lesson.' },

    { kind: 'heading', text: 'COUNT subtleties' },
    { kind: 'list', ordered: false, items: [
      '`COUNT(*)` counts rows, including rows with NULLs.',
      '`COUNT(col)` counts only rows where `col` is **not** NULL.',
      '`COUNT(DISTINCT col)` counts unique non-NULL values.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Sales by region, month, or product category.',
      'Active users per day (`COUNT(DISTINCT user_id)`).',
      'Average order value per customer.',
      'Any "per-something" metric that feeds a dashboard.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Films and average rating per genre
SELECT genre,
       COUNT(*) AS film_count,
       ROUND(AVG(rating), 2) AS avg_rating
FROM films
GROUP BY genre
ORDER BY film_count DESC;`,
    solution: `SELECT director,
       COUNT(*) AS films,
       ROUND(AVG(rating), 2) AS avg_rating,
       MAX(box_office_m) AS biggest_hit
FROM films
GROUP BY director
ORDER BY films DESC, avg_rating DESC;`,
  },

  exercises: [
    {
      id: 'grp-e1', difficulty: 'easy',
      objective: 'Count how many films are in the table in total. Name the column `total`.',
      starter: 'SELECT\nFROM films;',
      hints: ['With no GROUP BY, an aggregate covers the whole table.', 'Use `COUNT(*) AS total`.'],
      solution: 'SELECT COUNT(*) AS total\nFROM films;',
      explanation: '`COUNT(*)` with no grouping treats the entire table as one group, returning the total row count.',
    },
    {
      id: 'grp-e2', difficulty: 'easy',
      objective: 'Show the number of films per `country`. Show `country` and a count named `films`.',
      starter: 'SELECT country\nFROM films;',
      hints: ['Group by the country column.', 'Add `COUNT(*) AS films` and `GROUP BY country`.'],
      solution: 'SELECT country, COUNT(*) AS films\nFROM films\nGROUP BY country;',
      explanation: '`GROUP BY country` forms one pile per country; `COUNT(*)` reports each pile\u2019s size.',
    },
    {
      id: 'grp-m1', difficulty: 'medium',
      objective: 'For each `genre`, show the count of films and the **average** rating rounded to 2 decimals (`avg_rating`), highest average first.',
      starter: 'SELECT genre\nFROM films\nGROUP BY genre;',
      hints: ['`AVG(rating)` computes the mean per group.', 'Wrap it in `ROUND(..., 2)`.', 'Sort with `ORDER BY avg_rating DESC`.'],
      solution: 'SELECT genre,\n       COUNT(*) AS film_count,\n       ROUND(AVG(rating), 2) AS avg_rating\nFROM films\nGROUP BY genre\nORDER BY avg_rating DESC;',
      explanation: 'Grouping by genre lets `AVG(rating)` produce a per-genre mean; `ROUND` tidies it, and the sort ranks genres by quality.',
    },
    {
      id: 'grp-m2', difficulty: 'medium',
      objective: "Among USA films only, show each director's film count. Filter before grouping. Show `director` and `films`, most prolific first.",
      starter: 'SELECT director, COUNT(*) AS films\nFROM films\nGROUP BY director;',
      hints: ['Add a `WHERE country = \'USA\'` before the GROUP BY.', 'WHERE filters rows before they are grouped.', 'Order by the count descending.'],
      solution: "SELECT director, COUNT(*) AS films\nFROM films\nWHERE country = 'USA'\nGROUP BY director\nORDER BY films DESC;",
      explanation: '`WHERE` removes non-USA rows first, so only USA films reach the groups. Then each director\u2019s remaining films are counted.',
    },
    {
      id: 'grp-h1', difficulty: 'hard',
      objective: 'For each `country`, compute total box office (`total_box`), the number of distinct genres produced (`genres`), and the top rating (`best`). Sort by total box office descending.',
      starter: 'SELECT country\nFROM films\nGROUP BY country;',
      hints: ['`SUM(box_office_m)` totals revenue per country.', '`COUNT(DISTINCT genre)` counts unique genres.', '`MAX(rating)` gives the best-rated film in each country.'],
      solution: 'SELECT country,\n       ROUND(SUM(box_office_m), 1) AS total_box,\n       COUNT(DISTINCT genre) AS genres,\n       MAX(rating) AS best\nFROM films\nGROUP BY country\nORDER BY total_box DESC;',
      explanation: 'Each aggregate summarizes a different facet of the country group: SUM totals revenue, COUNT(DISTINCT genre) measures breadth, MAX(rating) finds the standout film.',
    },
    {
      id: 'grp-h2', difficulty: 'hard',
      objective: 'Show, per `release decade`, how many films and their average rating. Derive the decade as `(release_year / 10) * 10`. Show `decade`, `films`, `avg_rating`, oldest decade first.',
      starter: 'SELECT release_year\nFROM films;',
      hints: ['You can GROUP BY the same expression you SELECT: `(release_year / 10) * 10`.', 'Alias it `AS decade` in SELECT, but repeat the expression in GROUP BY (aliases are not visible there in strict SQL).', 'ORDER BY the decade ascending.'],
      solution: 'SELECT (release_year / 10) * 10 AS decade,\n       COUNT(*) AS films,\n       ROUND(AVG(rating), 2) AS avg_rating\nFROM films\nGROUP BY (release_year / 10) * 10\nORDER BY decade;',
      explanation: 'The integer-math expression floors each year to its decade, forming decade groups. Repeating the expression in GROUP BY keeps it portable across databases that don\u2019t allow aliases there.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'grp-q1', question: 'What does `GROUP BY` do?', options: ['Sorts the rows', 'Collapses rows into one row per group', 'Removes duplicate columns', 'Filters rows'], correctIndex: 1, explanation: 'GROUP BY partitions rows into groups and produces one summary row per group.' },
      { id: 'grp-q2', question: 'In `SELECT genre, COUNT(*) FROM films GROUP BY genre`, why is `genre` allowed in SELECT?', options: ['Because it is text', 'Because it appears in GROUP BY', 'Because it is the first column', 'It actually is not allowed'], correctIndex: 1, explanation: 'A non-aggregated column is only valid in SELECT if it appears in the GROUP BY.' },
      { id: 'grp-q3', question: 'What does `COUNT(box_office_m)` count, given some NULL values?', options: ['All rows', 'Only rows where box_office_m is NOT NULL', 'Only NULL rows', 'Distinct values'], correctIndex: 1, explanation: 'COUNT(col) ignores NULLs; only non-NULL values are counted. COUNT(*) would count all rows.' },
      { id: 'grp-q4', question: 'Which runs first: WHERE or GROUP BY?', options: ['GROUP BY', 'WHERE', 'They run together', 'Neither'], correctIndex: 1, explanation: 'WHERE filters individual rows before they are grouped, so it runs before GROUP BY.' },
      { id: 'grp-q5', question: 'How do you count unique directors?', options: ['`COUNT(director)`', '`COUNT(*)`', '`COUNT(DISTINCT director)`', '`SUM(director)`'], correctIndex: 2, explanation: 'COUNT(DISTINCT director) counts each unique non-NULL director once.' },
      { id: 'grp-q6', question: 'Grouping by two columns `GROUP BY country, genre` produces one row per…', options: ['Country', 'Genre', 'Unique (country, genre) combination', 'Film'], correctIndex: 2, explanation: 'Multiple grouping columns form a group for each distinct combination of their values.' },
    ],
    challenges: [
      { id: 'grp-c1', prompt: 'Show each `genre` and its film count (`films`), most films first.', solution: 'SELECT genre, COUNT(*) AS films FROM films GROUP BY genre ORDER BY films DESC;', hint: 'GROUP BY genre, COUNT(*), then ORDER BY the count descending.' },
      { id: 'grp-c2', prompt: 'Show each `director` and their average rating (`avg_rating`) rounded to 2 decimals, best average first.', solution: 'SELECT director, ROUND(AVG(rating),2) AS avg_rating FROM films GROUP BY director ORDER BY avg_rating DESC;', hint: 'AVG(rating) per director, rounded, ordered descending.' },
    ],
  },

  summary: {
    takeaways: [
      '`GROUP BY` collapses rows into one summary row per group.',
      'Aggregates: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`.',
      'Every SELECT column must be grouped or aggregated.',
      '`WHERE` filters rows *before* grouping.',
      '`COUNT(*)` counts rows; `COUNT(col)` skips NULLs; `COUNT(DISTINCT col)` counts unique values.',
    ],
    cheatSheet: [
      { syntax: 'COUNT(*)', meaning: 'Number of rows in the group.' },
      { syntax: 'SUM(c) / AVG(c)', meaning: 'Total / average of numeric column `c`.' },
      { syntax: 'MIN(c) / MAX(c)', meaning: 'Smallest / largest value.' },
      { syntax: 'GROUP BY c', meaning: 'One output row per distinct value of `c`.' },
      { syntax: 'GROUP BY a, b', meaning: 'One row per unique (a, b) pair.' },
      { syntax: 'COUNT(DISTINCT c)', meaning: 'Number of unique non-NULL values.' },
    ],
    mistakes: [
      'Selecting a bare column that is neither grouped nor aggregated — SQLite picks an arbitrary value and hides the bug.',
      'Confusing `COUNT(*)` with `COUNT(col)` when NULLs are present.',
      'Trying to filter groups with `WHERE` on an aggregate — that needs `HAVING` (next lesson).',
    ],
    bestPractices: [
      'Always alias aggregates (`AS film_count`) for readable output.',
      'Filter out unwanted rows with `WHERE` before grouping to keep aggregates correct.',
      'Repeat grouping expressions in `GROUP BY` rather than relying on aliases, for portability.',
      'Round averages for presentation, but keep raw values if feeding further calculations.',
    ],
  },
};
