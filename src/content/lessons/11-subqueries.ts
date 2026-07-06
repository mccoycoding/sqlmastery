import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 11 — Subqueries. Using one query's result inside another. */
export const subqueriesLesson: Lesson = {
  slug: 'subqueries',

  content: [
    { kind: 'paragraph', text: 'A **subquery** is a query nested inside another. It lets you answer questions that need a *result to compare against* — "films rated above the average," "the top film in each genre." The inner query computes something; the outer query uses it. Once this clicks, whole classes of problems open up.' },

    { kind: 'heading', text: 'A subquery that returns a single value' },
    { kind: 'paragraph', text: 'The simplest case: the inner query returns one number, and you compare each row against it. "Which films beat the overall average rating?"' },
    { kind: 'code', sql: 'SELECT title, rating\nFROM films\nWHERE rating > (SELECT AVG(rating) FROM films)\nORDER BY rating DESC;', title: 'Films above the average rating' },
    { kind: 'paragraph', text: 'The parenthesized `(SELECT AVG(rating) FROM films)` runs first, producing a single value — the average. The outer `WHERE` then compares each film\u2019s rating against it. You could not do this with a plain `WHERE`, because the average is not a fixed number you know in advance.' },
    { kind: 'callout', tone: 'tip', title: 'Why not just compute the average yourself?', text: 'You could run one query to find the average, then paste it into a second query — but that breaks the moment the data changes. The subquery recomputes it every time, keeping the answer correct automatically.' },

    { kind: 'heading', text: 'Subqueries that return a list: IN' },
    { kind: 'paragraph', text: 'An inner query can return a **set** of values, and the outer query tests membership with `IN`. "Films by directors who have also made a Thriller":' },
    { kind: 'code', sql: "SELECT title, director, genre\nFROM films\nWHERE director IN (\n  SELECT director FROM films WHERE genre = 'Thriller'\n)\nORDER BY director;", title: 'Membership test against a subquery list' },
    { kind: 'paragraph', text: 'The inner query lists every director who made a Thriller; the outer keeps films whose director is in that list. `NOT IN` inverts it — but be careful: `NOT IN` with any NULL in the list returns no rows, a classic trap.' },

    { kind: 'heading', text: 'EXISTS: does a related row exist?' },
    { kind: 'paragraph', text: '`EXISTS` tests whether a subquery returns *any* rows at all — it does not care about values, just existence. It often expresses "has at least one related record" more clearly (and sometimes faster) than `IN`.' },
    { kind: 'code', sql: "SELECT DISTINCT f.director\nFROM films f\nWHERE EXISTS (\n  SELECT 1 FROM films x\n  WHERE x.director = f.director AND x.rating >= 8.5\n);", title: 'Directors who have at least one 8.5+ film' },
    { kind: 'paragraph', text: 'The inner query references the outer query\u2019s `f.director` — this is a **correlated subquery**: it runs once per outer row, checking a condition specific to that row. `SELECT 1` is a convention meaning "we only care whether a row exists, not what it contains."' },

    { kind: 'heading', text: 'Subqueries in the SELECT list' },
    { kind: 'paragraph', text: 'A subquery returning one value can appear as a computed column too — handy for showing each row alongside a benchmark:' },
    { kind: 'code', sql: 'SELECT title, rating,\n       ROUND(rating - (SELECT AVG(rating) FROM films), 2) AS vs_avg\nFROM films\nORDER BY vs_avg DESC;', title: 'Each film\u2019s rating relative to the average' },

    { kind: 'heading', text: 'Subqueries in FROM: derived tables' },
    { kind: 'paragraph', text: 'A subquery can stand in for a table in `FROM` — a **derived table**. Compute an intermediate result, then query *that*. Here we first summarize per genre, then filter the summary:' },
    { kind: 'code', sql: 'SELECT genre, avg_rating\nFROM (\n  SELECT genre, ROUND(AVG(rating), 2) AS avg_rating\n  FROM films\n  GROUP BY genre\n) AS genre_stats\nWHERE avg_rating >= 8.0\nORDER BY avg_rating DESC;', title: 'Query a summarized derived table' },
    { kind: 'callout', tone: 'info', title: 'A hint of what\u2019s next', text: 'Derived tables get unwieldy when nested deeply. The next lesson introduces **CTEs** (`WITH`), which give these intermediate results a name and read far more cleanly. A derived table and a CTE do the same job; CTEs are usually nicer.' },

    { kind: 'heading', text: 'Correlated vs non-correlated' },
    { kind: 'list', ordered: false, items: [
      '**Non-correlated**: the subquery is independent — it runs once, and its result is reused (e.g. the overall average).',
      '**Correlated**: the subquery references the outer row, so it re-evaluates per outer row (e.g. EXISTS checking each director).',
      'Correlated subqueries are more flexible but can be slower, since they run repeatedly. On big tables, a JOIN or window function is often faster.',
    ] },

    { kind: 'heading', text: 'Common mistakes & performance' },
    { kind: 'list', ordered: false, items: [
      '**`NOT IN` with NULLs** silently returns nothing — prefer `NOT EXISTS` when the subquery column can be NULL.',
      '**A scalar subquery returning more than one row** errors out — make sure single-value subqueries really return one value.',
      '**Overusing correlated subqueries** where a JOIN would be clearer and faster.',
      'Give derived tables an alias (`AS genre_stats`) — it is required.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Comparing rows to an aggregate (above average, above median, top percentile).',
      '"Has related activity" checks with EXISTS (customers who have ordered, posts with comments).',
      'Filtering a summary of a summary via derived tables.',
      'Fetching a single reference value (latest date, max id) to compare against.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Films rated above the overall average
SELECT title, rating,
       ROUND(rating - (SELECT AVG(rating) FROM films), 2) AS vs_avg
FROM films
WHERE rating > (SELECT AVG(rating) FROM films)
ORDER BY vs_avg DESC;`,
    solution: `SELECT genre, avg_rating
FROM (
  SELECT genre, ROUND(AVG(rating), 2) AS avg_rating
  FROM films
  GROUP BY genre
) AS genre_stats
WHERE avg_rating >= 8.0
ORDER BY avg_rating DESC;`,
  },

  exercises: [
    {
      id: 'sub-e1', difficulty: 'easy',
      objective: 'Find films whose rating is above the overall average rating. Show `title` and `rating`, best first.',
      starter: 'SELECT title, rating\nFROM films;',
      hints: ['Compute the average with a scalar subquery: `(SELECT AVG(rating) FROM films)`.', 'Compare each rating against it in WHERE.'],
      solution: 'SELECT title, rating\nFROM films\nWHERE rating > (SELECT AVG(rating) FROM films)\nORDER BY rating DESC;',
      explanation: 'The scalar subquery yields the average once; the outer WHERE keeps films exceeding it.',
    },
    {
      id: 'sub-e2', difficulty: 'easy',
      objective: 'Find the film(s) with the maximum box office. Show `title` and `box_office_m`.',
      starter: 'SELECT title, box_office_m\nFROM films;',
      hints: ['Get the max with `(SELECT MAX(box_office_m) FROM films)`.', 'Match rows equal to it in WHERE.'],
      solution: 'SELECT title, box_office_m\nFROM films\nWHERE box_office_m = (SELECT MAX(box_office_m) FROM films);',
      explanation: 'The subquery finds the maximum box office; the outer query returns the film(s) matching that value.',
    },
    {
      id: 'sub-m1', difficulty: 'medium',
      objective: "List films directed by anyone who has also made a 'Sci-Fi' film. Show `title`, `director`, `genre`.",
      starter: 'SELECT title, director, genre\nFROM films;',
      hints: ["Inner query: directors of Sci-Fi films.", 'Outer query: `WHERE director IN (that list)`.'],
      solution: "SELECT title, director, genre\nFROM films\nWHERE director IN (\n  SELECT director FROM films WHERE genre = 'Sci-Fi'\n)\nORDER BY director;",
      explanation: 'The subquery produces the set of Sci-Fi directors; IN keeps every film whose director belongs to that set.',
    },
    {
      id: 'sub-m2', difficulty: 'medium',
      objective: "Show each film\u2019s `title`, `rating`, and how far it sits above or below its **country\u2019s** average rating (`vs_country`, 2 decimals). Use a correlated subquery.",
      starter: 'SELECT title, rating, country\nFROM films;',
      hints: ['The benchmark depends on the row\u2019s country — that means a correlated subquery.', 'Inner: `SELECT AVG(rating) FROM films x WHERE x.country = f.country`.', 'Subtract it from the outer rating.'],
      solution: 'SELECT f.title, f.rating,\n       ROUND(f.rating - (SELECT AVG(x.rating) FROM films x WHERE x.country = f.country), 2) AS vs_country\nFROM films f\nORDER BY vs_country DESC;',
      explanation: 'The correlated subquery recomputes the average for each row\u2019s own country, so the difference is measured against the right benchmark per film.',
    },
    {
      id: 'sub-h1', difficulty: 'hard',
      objective: "Using EXISTS, list directors who have at least one film rated 8.4 or higher. Show the distinct `director` only.",
      starter: 'SELECT DISTINCT director\nFROM films f;',
      hints: ['Use `WHERE EXISTS (SELECT 1 FROM films x WHERE x.director = f.director AND x.rating >= 8.4)`.', 'SELECT 1 signals you only care about existence.', 'DISTINCT removes repeats.'],
      solution: 'SELECT DISTINCT f.director\nFROM films f\nWHERE EXISTS (\n  SELECT 1 FROM films x\n  WHERE x.director = f.director AND x.rating >= 8.4\n);',
      explanation: 'The correlated EXISTS returns true for any director with a qualifying film; DISTINCT collapses the directors to a unique list.',
    },
    {
      id: 'sub-h2', difficulty: 'hard',
      objective: "From a per-country summary, return only countries whose **average rating** exceeds the **overall** average rating. Show `country` and `country_avg` (2 dp). Use a derived table plus a scalar subquery.",
      starter: 'SELECT country, ROUND(AVG(rating),2) AS country_avg\nFROM films\nGROUP BY country;',
      hints: ['Wrap the per-country averages in a derived table (give it an alias).', 'In the outer WHERE, compare country_avg to `(SELECT AVG(rating) FROM films)`.', 'Order by country_avg descending.'],
      solution: 'SELECT country, country_avg\nFROM (\n  SELECT country, ROUND(AVG(rating), 2) AS country_avg\n  FROM films\n  GROUP BY country\n) AS c\nWHERE country_avg > (SELECT AVG(rating) FROM films)\nORDER BY country_avg DESC;',
      explanation: 'The derived table computes each country\u2019s average; the scalar subquery supplies the global average; the outer WHERE keeps only countries beating it.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'sub-q1', question: 'What is a subquery?', options: ['A saved query', 'A query nested inside another query', 'A backup table', 'A type of join'], correctIndex: 1, explanation: 'A subquery is a query embedded within another, whose result the outer query uses.' },
      { id: 'sub-q2', question: 'A scalar subquery must return…', options: ['Many rows', 'Exactly one value', 'No rows', 'A whole table'], correctIndex: 1, explanation: 'Used where a single value is expected (e.g. after =), a scalar subquery must yield one value or it errors.' },
      { id: 'sub-q3', question: 'What does a correlated subquery reference?', options: ['Nothing outside itself', 'A column from the outer query', 'Only constants', 'Another database'], correctIndex: 1, explanation: 'A correlated subquery depends on the outer row, so it re-evaluates for each outer row.' },
      { id: 'sub-q4', question: 'What does EXISTS test?', options: ['Whether values are equal', 'Whether the subquery returns any rows', 'The row count exactly', 'Whether a column is NULL'], correctIndex: 1, explanation: 'EXISTS is true if the subquery yields at least one row, regardless of its contents.' },
      { id: 'sub-q5', question: 'Why can `NOT IN` be dangerous?', options: ['It is slow', 'If the list contains a NULL, it returns no rows', 'It is invalid SQL', 'It sorts results'], correctIndex: 1, explanation: 'A NULL in the NOT IN list makes the comparison unknown for all rows, yielding nothing; NOT EXISTS avoids this.' },
      { id: 'sub-q6', question: 'A subquery used in the FROM clause is called…', options: ['A join', 'A derived table', 'A view', 'A CTE only'], correctIndex: 1, explanation: 'A subquery in FROM acts as a derived table and must be given an alias.' },
    ],
    challenges: [
      { id: 'sub-c1', prompt: 'Return films with above-average box office (ignore NULLs): `title`, `box_office_m`, highest first.', solution: 'SELECT title, box_office_m FROM films WHERE box_office_m > (SELECT AVG(box_office_m) FROM films WHERE box_office_m IS NOT NULL) ORDER BY box_office_m DESC;', hint: 'Scalar subquery for the average box office; compare each film to it.' },
      { id: 'sub-c2', prompt: "Return distinct directors who have made a film in the 'Animation' genre, using IN.", solution: "SELECT DISTINCT director FROM films WHERE director IN (SELECT director FROM films WHERE genre = 'Animation');", hint: 'Inner query lists Animation directors; outer filters with IN.' },
    ],
  },

  summary: {
    takeaways: [
      'A subquery is a query nested in another; the inner result feeds the outer query.',
      'Scalar subqueries return one value (compare with `=`, `>`, etc.).',
      'List subqueries pair with `IN`/`NOT IN`; `EXISTS` tests for any matching row.',
      'Correlated subqueries reference the outer row and re-run per row.',
      'Subqueries in `FROM` are derived tables and need an alias.',
    ],
    cheatSheet: [
      { syntax: 'WHERE x > (SELECT AVG(x) FROM t)', meaning: 'Compare against a scalar subquery.' },
      { syntax: 'WHERE c IN (SELECT c FROM t …)', meaning: 'Membership against a list subquery.' },
      { syntax: 'WHERE EXISTS (SELECT 1 FROM t WHERE …)', meaning: 'True if any related row exists.' },
      { syntax: 'FROM (SELECT … ) AS d', meaning: 'Derived table (needs an alias).' },
      { syntax: 'SELECT x, (SELECT … ) AS b', meaning: 'Scalar subquery as a computed column.' },
    ],
    mistakes: [
      '`NOT IN` against a list containing NULL returns no rows — use `NOT EXISTS`.',
      'A scalar subquery accidentally returning multiple rows throws an error.',
      'Forgetting to alias a derived table in `FROM`.',
      'Using slow correlated subqueries where a JOIN or window function fits better.',
    ],
    bestPractices: [
      'Prefer `EXISTS`/`NOT EXISTS` over `IN`/`NOT IN` when NULLs are possible.',
      'Keep scalar subqueries genuinely single-valued.',
      'Reach for CTEs (next lesson) when derived tables get nested and hard to read.',
      'Consider a JOIN or window function when a correlated subquery is a performance bottleneck.',
    ],
  },
};
