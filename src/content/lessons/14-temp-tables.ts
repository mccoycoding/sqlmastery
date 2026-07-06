import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 14 — Temporary Tables. Staging intermediate results within a session. */
export const tempTablesLesson: Lesson = {
  slug: 'temp-tables',

  content: [
    { kind: 'paragraph', text: 'A CTE lives for a single statement. Sometimes you need an intermediate result that several **separate** queries can reuse — computed once, then queried again and again in the same session. That is a **temporary table**: a real table that exists only for your connection and disappears when the session ends. It is the right tool for multi-step work that does not fit in one statement.' },

    { kind: 'callout', tone: 'info', title: 'How to run multi-statement examples here', text: 'The playground executes everything in the editor as one script and shows the **last** statement\u2019s result. So you can `CREATE` a temp table and then `SELECT` from it in the same run — exactly as the examples below do. Use **Reset** if a table name collides after re-running.' },

    { kind: 'heading', text: 'Creating a temporary table' },
    { kind: 'code', sql: "DROP TABLE IF EXISTS strong;\nCREATE TEMPORARY TABLE strong AS\n  SELECT title, genre, rating\n  FROM films\n  WHERE rating >= 8.0;\n\nSELECT * FROM strong ORDER BY rating DESC;", title: 'Create from a query, then use it' },
    { kind: 'paragraph', text: '`CREATE TEMPORARY TABLE name AS SELECT …` runs the query once and stores its result as a table you can query repeatedly. The `DROP TABLE IF EXISTS` line first makes the script safe to re-run — without it, creating a table that already exists errors.' },
    { kind: 'callout', tone: 'tip', title: 'TEMPORARY means session-scoped', text: 'A temporary table is visible only to your connection and is dropped automatically when the session closes. Two users (or two connections) each get their own — they never collide. That isolation is exactly why temp tables are safe for staging.' },

    { kind: 'heading', text: 'Why not just use a CTE?' },
    { kind: 'paragraph', text: 'A CTE is perfect when the intermediate result is used **once**, inside a single query. A temp table wins when:' },
    { kind: 'list', ordered: false, items: [
      'You need the same intermediate in **several separate** queries.',
      'The intermediate is **expensive** to compute and you want to pay for it once.',
      'You are working **step by step** — build a staging table, inspect it, refine it, then use it.',
      'You want to **add an index** to the intermediate for faster repeated lookups (in databases that support it).',
    ] },

    { kind: 'heading', text: 'Building a multi-step pipeline' },
    { kind: 'paragraph', text: 'Temp tables let you break a big transformation into stages, each stored and inspectable. Here we stage per-genre stats, then query that staging table:' },
    { kind: 'code', sql: "DROP TABLE IF EXISTS genre_stats;\nCREATE TEMPORARY TABLE genre_stats AS\n  SELECT genre,\n         COUNT(*) AS films,\n         ROUND(AVG(rating), 2) AS avg_rating,\n         ROUND(SUM(box_office_m), 1) AS total_box\n  FROM films\n  GROUP BY genre;\n\nSELECT genre, avg_rating\nFROM genre_stats\nWHERE films >= 3\nORDER BY avg_rating DESC;", title: 'Stage once, query the staged result' },
    { kind: 'paragraph', text: 'Now `genre_stats` can be queried as many times as you like — for average ratings, for box-office totals, for filtering — without recomputing the aggregation each time.' },

    { kind: 'heading', text: 'Inserting into a temp table over multiple steps' },
    { kind: 'paragraph', text: 'You can also create an empty temp table and fill it incrementally, which is handy when assembling data from several sources:' },
    { kind: 'code', sql: "DROP TABLE IF EXISTS shortlist;\nCREATE TEMPORARY TABLE shortlist (title TEXT, reason TEXT);\n\nINSERT INTO shortlist\n  SELECT title, 'high rating' FROM films WHERE rating >= 8.5;\nINSERT INTO shortlist\n  SELECT title, 'blockbuster' FROM films WHERE box_office_m >= 400;\n\nSELECT * FROM shortlist ORDER BY title;", title: 'Fill a temp table from multiple inserts' },

    { kind: 'heading', text: 'Temp tables vs CTEs vs subqueries — the full picture' },
    { kind: 'diagram-table', name: 'choosing an intermediate', columns: [{ name: 'tool' }, { name: 'scope' }, { name: 'best for' }], rows: [['Subquery', 'where it appears', 'one small inline step'], ['CTE', 'one statement', 'multi-step logic in a single query'], ['Temp table', 'the session', 'reuse across several statements']], caption: 'Pick by how widely the intermediate must be reused.' },

    { kind: 'heading', text: 'Dialect notes' },
    { kind: 'list', ordered: false, items: [
      'SQLite (this engine) and MySQL both use `CREATE TEMPORARY TABLE`.',
      'MySQL note: a temporary table generally cannot be referenced **twice in the same query** (e.g. self-join) — a real quirk to remember.',
      'In MySQL, temp tables also vanish at session end and are invisible to other connections, same as here.',
      'Some databases prefer `CREATE TEMP TABLE … AS` — the concept is identical.',
    ] },

    { kind: 'heading', text: 'Cleaning up' },
    { kind: 'paragraph', text: 'Temp tables drop themselves when the session ends, but you can drop one explicitly with `DROP TABLE name` when you are done — useful in long sessions to free resources or reuse a name.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Staging a cleaned or filtered dataset before running several analyses on it.',
      'Caching an expensive aggregation to reuse across a reporting session.',
      'ETL-style pipelines: land raw data, transform in stages, then load the result.',
      'Assembling a working set from multiple sources before a final query.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Stage per-genre stats, then query the staging table.
-- (Runs as one script; the last SELECT is shown. Use Reset if a name collides.)
DROP TABLE IF EXISTS genre_stats;
CREATE TEMPORARY TABLE genre_stats AS
  SELECT genre,
         COUNT(*) AS films,
         ROUND(AVG(rating), 2) AS avg_rating
  FROM films
  GROUP BY genre;

SELECT genre, films, avg_rating
FROM genre_stats
ORDER BY avg_rating DESC;`,
    solution: `DROP TABLE IF EXISTS director_stats;
CREATE TEMPORARY TABLE director_stats AS
  SELECT director,
         COUNT(*) AS films,
         ROUND(AVG(rating), 2) AS avg_rating
  FROM films
  GROUP BY director;

SELECT director, films, avg_rating
FROM director_stats
WHERE films >= 2
ORDER BY avg_rating DESC;`,
  },

  exercises: [
    {
      id: 'tmp-e1', difficulty: 'easy',
      objective: "Create a temporary table `recent` holding films from 2018 or later (all columns), then select their `title` and `release_year`, newest first.",
      starter: "DROP TABLE IF EXISTS recent;\nCREATE TEMPORARY TABLE recent AS\n  SELECT * FROM films WHERE release_year >= 2018;\n\nSELECT ...;",
      hints: ['The temp table already filters to recent films.', 'Select title and release_year from it, ORDER BY release_year DESC.'],
      solution: "DROP TABLE IF EXISTS recent;\nCREATE TEMPORARY TABLE recent AS\n  SELECT * FROM films WHERE release_year >= 2018;\n\nSELECT title, release_year\nFROM recent\nORDER BY release_year DESC;",
      explanation: 'The temp table stages the recent films; the follow-up query reads from that staged set.',
    },
    {
      id: 'tmp-e2', difficulty: 'easy',
      objective: "Stage a temp table `by_country` with each country\u2019s film count, then return countries with 2+ films. Columns `country`, `films`.",
      starter: "DROP TABLE IF EXISTS by_country;\nCREATE TEMPORARY TABLE by_country AS\n  SELECT country, COUNT(*) AS films FROM films GROUP BY country;\n\nSELECT ...;",
      hints: ['The temp table holds per-country counts.', 'Filter `WHERE films >= 2` in the final query.'],
      solution: "DROP TABLE IF EXISTS by_country;\nCREATE TEMPORARY TABLE by_country AS\n  SELECT country, COUNT(*) AS films FROM films GROUP BY country;\n\nSELECT country, films\nFROM by_country\nWHERE films >= 2\nORDER BY films DESC;",
      explanation: 'Aggregation is done once into the temp table; the outer query just filters and sorts the staged counts.',
    },
    {
      id: 'tmp-m1', difficulty: 'medium',
      objective: "Create a temp table `hits` (columns: title, box_office_m) via an empty definition, insert films with box office >= 300, then select all of `hits` ordered by box_office_m descending.",
      starter: "DROP TABLE IF EXISTS hits;\nCREATE TEMPORARY TABLE hits (title TEXT, box_office_m REAL);\n\nINSERT INTO hits ...;\n\nSELECT * FROM hits ...;",
      hints: ['INSERT INTO hits SELECT title, box_office_m FROM films WHERE box_office_m >= 300.', 'Then SELECT * FROM hits ORDER BY box_office_m DESC.'],
      solution: "DROP TABLE IF EXISTS hits;\nCREATE TEMPORARY TABLE hits (title TEXT, box_office_m REAL);\n\nINSERT INTO hits\n  SELECT title, box_office_m FROM films WHERE box_office_m >= 300;\n\nSELECT * FROM hits ORDER BY box_office_m DESC;",
      explanation: 'An empty temp table is defined, filled by an INSERT…SELECT, then queried — the create/insert/query staging pattern.',
    },
    {
      id: 'tmp-m2', difficulty: 'medium',
      objective: "Stage `director_stats` (director, films, avg_rating), then return directors whose average rating is 8.2 or higher. Columns `director`, `avg_rating`, best first.",
      starter: "DROP TABLE IF EXISTS director_stats;\nCREATE TEMPORARY TABLE director_stats AS\n  SELECT director, COUNT(*) AS films, ROUND(AVG(rating),2) AS avg_rating\n  FROM films GROUP BY director;\n\nSELECT ...;",
      hints: ['The temp table already has avg_rating per director.', 'Filter `WHERE avg_rating >= 8.2`, order descending.'],
      solution: "DROP TABLE IF EXISTS director_stats;\nCREATE TEMPORARY TABLE director_stats AS\n  SELECT director, COUNT(*) AS films, ROUND(AVG(rating),2) AS avg_rating\n  FROM films GROUP BY director;\n\nSELECT director, avg_rating\nFROM director_stats\nWHERE avg_rating >= 8.2\nORDER BY avg_rating DESC;",
      explanation: 'Per-director aggregates are staged once; the final query filters the staged table by average rating.',
    },
    {
      id: 'tmp-h1', difficulty: 'hard',
      objective: "Two-stage pipeline: stage `country_stats` (country, films, avg_rating, total_box), then from it return countries whose avg_rating beats the overall average of the staged table. Columns `country`, `avg_rating`.",
      starter: "DROP TABLE IF EXISTS country_stats;\nCREATE TEMPORARY TABLE country_stats AS\n  SELECT country, COUNT(*) AS films, ROUND(AVG(rating),2) AS avg_rating, ROUND(SUM(box_office_m),1) AS total_box\n  FROM films GROUP BY country;\n\nSELECT ...;",
      hints: ['The overall average of the staged averages is `(SELECT AVG(avg_rating) FROM country_stats)`.', 'Compare each country\u2019s avg_rating against it.', 'Order by avg_rating DESC.'],
      solution: "DROP TABLE IF EXISTS country_stats;\nCREATE TEMPORARY TABLE country_stats AS\n  SELECT country, COUNT(*) AS films, ROUND(AVG(rating),2) AS avg_rating, ROUND(SUM(box_office_m),1) AS total_box\n  FROM films GROUP BY country;\n\nSELECT country, avg_rating\nFROM country_stats\nWHERE avg_rating > (SELECT AVG(avg_rating) FROM country_stats)\nORDER BY avg_rating DESC;",
      explanation: 'The temp table is queried twice in the final statement — once for rows, once (as a subquery) for the benchmark average — showing the reuse advantage temp tables give.',
    },
    {
      id: 'tmp-h2', difficulty: 'hard',
      objective: "Assemble a `watchlist` temp table (title, reason) from two inserts: films rated >= 8.5 tagged 'acclaimed', and films with box_office_m >= 400 tagged 'blockbuster'. Return all rows ordered by title. (A film may appear twice with different reasons.)",
      starter: "DROP TABLE IF EXISTS watchlist;\nCREATE TEMPORARY TABLE watchlist (title TEXT, reason TEXT);\n\nINSERT INTO watchlist ...;\nINSERT INTO watchlist ...;\n\nSELECT * FROM watchlist ...;",
      hints: ["First INSERT: SELECT title, 'acclaimed' FROM films WHERE rating >= 8.5.", "Second INSERT: SELECT title, 'blockbuster' FROM films WHERE box_office_m >= 400.", 'Then SELECT * FROM watchlist ORDER BY title.'],
      solution: "DROP TABLE IF EXISTS watchlist;\nCREATE TEMPORARY TABLE watchlist (title TEXT, reason TEXT);\n\nINSERT INTO watchlist\n  SELECT title, 'acclaimed' FROM films WHERE rating >= 8.5;\nINSERT INTO watchlist\n  SELECT title, 'blockbuster' FROM films WHERE box_office_m >= 400;\n\nSELECT * FROM watchlist ORDER BY title;",
      explanation: 'Two INSERT…SELECT statements accumulate rows from different criteria into one staging table; a film meeting both criteria appears twice with distinct reasons.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'tmp-q1', question: 'How long does a temporary table live?', options: ['Forever', 'Until the session/connection ends', 'One statement', 'One hour'], correctIndex: 1, explanation: 'A temporary table exists for the duration of the session and is dropped automatically when it ends.' },
      { id: 'tmp-q2', question: 'Who can see your temporary table?', options: ['Everyone', 'Only your own connection', 'Other users too', 'Only admins'], correctIndex: 1, explanation: 'Temp tables are session-scoped and invisible to other connections, so names never collide between users.' },
      { id: 'tmp-q3', question: 'When is a temp table preferable to a CTE?', options: ['Always', 'When several separate statements reuse the same intermediate', 'For a single query', 'Never'], correctIndex: 1, explanation: 'A CTE is scoped to one statement; a temp table persists so multiple statements can reuse it.' },
      { id: 'tmp-q4', question: 'What does `CREATE TEMPORARY TABLE t AS SELECT …` do?', options: ['Defines an empty table', 'Runs the query and stores its result as a temp table', 'Deletes a table', 'Creates an index'], correctIndex: 1, explanation: 'CTAS materializes the query result into a new temporary table in one step.' },
      { id: 'tmp-q5', question: 'Why include `DROP TABLE IF EXISTS` before creating?', options: ['Required syntax', 'Makes the script safe to re-run without a name collision', 'It speeds up creation', 'It adds an index'], correctIndex: 1, explanation: 'Dropping first avoids an error if the table already exists from a previous run.' },
      { id: 'tmp-q6', question: 'A benefit of staging into a temp table is…', options: ['It changes the source data', 'Computing an expensive intermediate once, then reusing it', 'It removes the need for SELECT', 'It sorts automatically'], correctIndex: 1, explanation: 'Staging pays the computation cost once; subsequent queries read the stored result cheaply.' },
    ],
    challenges: [
      { id: 'tmp-c1', prompt: "Create a temp table `top` of films rated 8.5+ (title, rating), then select all of it ordered by rating descending.", solution: "DROP TABLE IF EXISTS top; CREATE TEMPORARY TABLE top AS SELECT title, rating FROM films WHERE rating >= 8.5; SELECT * FROM top ORDER BY rating DESC;", hint: 'CTAS to build top, then SELECT * FROM top ORDER BY rating DESC.' },
      { id: 'tmp-c2', prompt: "Stage `gc` with genre counts (genre, films), then return only genres with more than 3 films.", solution: "DROP TABLE IF EXISTS gc; CREATE TEMPORARY TABLE gc AS SELECT genre, COUNT(*) AS films FROM films GROUP BY genre; SELECT genre, films FROM gc WHERE films > 3 ORDER BY films DESC;", hint: 'Build the counts into gc, then filter films > 3.' },
    ],
  },

  summary: {
    takeaways: [
      'A temporary table is a real, session-scoped table for staging intermediate results.',
      'It persists across multiple statements — unlike a CTE, which lasts one statement.',
      '`CREATE TEMPORARY TABLE t AS SELECT …` materializes a query result to reuse.',
      'Temp tables are private to your connection and auto-drop at session end.',
      'Prefer temp tables when an intermediate is reused across queries or is expensive.',
    ],
    cheatSheet: [
      { syntax: 'CREATE TEMPORARY TABLE t AS SELECT …', meaning: 'Materialize a query result into a temp table.' },
      { syntax: 'CREATE TEMPORARY TABLE t (…cols…)', meaning: 'Define an empty temp table to fill later.' },
      { syntax: 'INSERT INTO t SELECT …', meaning: 'Add rows to the temp table.' },
      { syntax: 'DROP TABLE IF EXISTS t', meaning: 'Remove it (and make scripts re-runnable).' },
    ],
    mistakes: [
      'Re-running a CREATE without DROP IF EXISTS, causing a "table already exists" error.',
      'Reaching for a temp table when a single-statement CTE would do.',
      'Assuming a temp table is shared — it is private to your session.',
      'In MySQL, referencing the same temp table twice in one query (often disallowed).',
    ],
    bestPractices: [
      'Prefix scripts with `DROP TABLE IF EXISTS` so they can be run repeatedly.',
      'Use temp tables to stage expensive intermediates once and reuse them.',
      'Give staging tables descriptive names reflecting their contents.',
      'Drop temp tables when finished in long sessions to free resources.',
    ],
  },
};
