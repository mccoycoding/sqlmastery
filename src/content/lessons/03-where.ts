import type { Lesson } from '../../types/lesson';

/**
 * Module 3 — The WHERE Clause.
 * Reuses the `films` dataset from the SELECT lesson (same shape, now with a
 * couple of NULLs to teach IS NULL). Continuity lets learners focus on the new
 * concept rather than re-learning the data.
 */

const SEED = `
CREATE TABLE films (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  director TEXT,
  release_year INTEGER,
  runtime_min INTEGER,
  genre TEXT,
  rating REAL,
  box_office_m REAL
);
INSERT INTO films (id, title, director, release_year, runtime_min, genre, rating, box_office_m) VALUES
  (1,'Spirited Away','Hayao Miyazaki',2001,125,'Animation',8.6,395.6),
  (2,'Parasite','Bong Joon-ho',2019,132,'Thriller',8.5,263.1),
  (3,'Mad Max: Fury Road','George Miller',2015,120,'Action',8.1,375.0),
  (4,'The Grand Budapest Hotel','Wes Anderson',2014,99,'Comedy',8.1,172.9),
  (5,'Whiplash','Damien Chazelle',2014,106,'Drama',8.5,49.0),
  (6,'Arrival','Denis Villeneuve',2016,116,'Sci-Fi',7.9,203.4),
  (7,'Coco','Lee Unkrich',2017,105,'Animation',8.4,807.8),
  (8,'Get Out','Jordan Peele',2017,104,'Thriller',7.7,255.4),
  (9,'Dune','Denis Villeneuve',2021,155,'Sci-Fi',8.0,401.8),
  (10,'La La Land','Damien Chazelle',2016,128,'Musical',8.0,447.4),
  (11,'Interstellar','Christopher Nolan',2014,169,'Sci-Fi',8.7,701.7),
  (12,'Knives Out','Rian Johnson',2019,130,'Comedy',7.9,312.9),
  (13,'The Lighthouse','Robert Eggers',2019,109,'Drama',7.5,NULL),
  (14,'Aftersun','Charlotte Wells',2022,102,'Drama',7.6,NULL);
`.trim();

const TABLES = [
  {
    name: 'films',
    columns: [
      { name: 'id', type: 'INTEGER', note: 'key' },
      { name: 'title', type: 'TEXT' },
      { name: 'director', type: 'TEXT' },
      { name: 'release_year', type: 'INTEGER' },
      { name: 'runtime_min', type: 'INTEGER' },
      { name: 'genre', type: 'TEXT' },
      { name: 'rating', type: 'REAL' },
      { name: 'box_office_m', type: 'REAL' },
    ],
  },
];

export const whereLesson: Lesson = {
  slug: 'where',

  content: [
    { kind: 'paragraph', text: 'A `SELECT` without a filter hands back *every* row. Most of the time you want a slice: the high-rated films, the ones from a certain year, the thrillers. The `WHERE` clause is the filter — it keeps only the rows that make a condition **true** and discards the rest.' },

    { kind: 'heading', text: 'The mental model' },
    { kind: 'paragraph', text: 'Picture the database walking through the table one row at a time, testing your condition against each. If the condition is true, the row passes through; if false, it is dropped. `WHERE` never changes the data — it just decides which rows you get to see.' },
    { kind: 'diagram-flow', activeStep: 'WHERE', caption: 'WHERE runs early — right after FROM — filtering rows before SELECT picks columns.' },

    { kind: 'heading', text: 'Basic syntax' },
    { kind: 'code', sql: "SELECT title, rating\nFROM films\nWHERE rating >= 8.5;", title: 'Only the highly-rated films' },
    { kind: 'paragraph', text: 'The clause goes *after* `FROM` and *before* `ORDER BY`. Read it as: "from films, keep the rows where rating is at least 8.5, then show title and rating."' },

    { kind: 'heading', text: 'Comparison operators' },
    { kind: 'paragraph', text: 'These are the building blocks of nearly every condition:' },
    { kind: 'list', ordered: false, items: [
      '`=` equal to — `genre = \'Sci-Fi\'`',
      '`<>` or `!=` not equal to — `genre <> \'Comedy\'`',
      '`<`, `>`, `<=`, `>=` — for numbers and dates — `release_year > 2015`',
    ] },
    { kind: 'callout', tone: 'warning', title: 'Strings need quotes', text: 'Text values go in single quotes: `WHERE genre = \'Drama\'`. Numbers do not: `WHERE rating > 8`. Mixing these up is the most common beginner error.' },

    { kind: 'heading', text: 'Combining conditions: AND, OR, NOT' },
    { kind: 'paragraph', text: 'Real filters usually combine multiple tests. `AND` requires *both* sides to be true; `OR` requires *either*; `NOT` flips a condition.' },
    { kind: 'code', sql: "SELECT title, genre, rating\nFROM films\nWHERE genre = 'Sci-Fi' AND rating > 8.0;", title: 'Sci-Fi films rated above 8.0' },
    { kind: 'code', sql: "SELECT title, genre\nFROM films\nWHERE genre = 'Comedy' OR genre = 'Musical';", title: 'Either genre' },
    { kind: 'callout', tone: 'danger', title: 'AND binds tighter than OR', text: 'This bites everyone eventually. `A OR B AND C` means `A OR (B AND C)`, not `(A OR B) AND C`. When mixing `AND` and `OR`, wrap the intended grouping in parentheses to be explicit — your future self will thank you.' },
    { kind: 'code', sql: "SELECT title, genre, release_year\nFROM films\nWHERE (genre = 'Sci-Fi' OR genre = 'Thriller')\n  AND release_year >= 2017;", title: 'Parentheses make intent unambiguous' },

    { kind: 'heading', text: 'Handy shorthands: BETWEEN, IN, LIKE' },
    { kind: 'paragraph', text: 'SQL gives you cleaner ways to express common filters.' },
    { kind: 'code', sql: "SELECT title, release_year\nFROM films\nWHERE release_year BETWEEN 2014 AND 2016;", title: 'BETWEEN is inclusive of both ends' },
    { kind: 'paragraph', text: '`BETWEEN a AND b` is shorthand for `>= a AND <= b` — note both bounds are **included**.' },
    { kind: 'code', sql: "SELECT title, genre\nFROM films\nWHERE genre IN ('Animation', 'Drama', 'Musical');", title: 'IN matches any value in a list' },
    { kind: 'paragraph', text: '`IN (...)` is a compact `OR` — the row passes if the column equals any value in the list. It reads far better than three chained `OR`s.' },
    { kind: 'code', sql: "SELECT title\nFROM films\nWHERE title LIKE 'The %';", title: "LIKE matches text patterns" },
    { kind: 'list', ordered: false, items: [
      '`%` matches any run of characters — `\'The %\'` finds titles starting with "The ".',
      '`_` matches exactly one character — `\'_oco\'` would match "Coco".',
      'Combine them: `\'%Max%\'` finds "Max" anywhere in the title.',
    ] },

    { kind: 'heading', text: 'The NULL trap' },
    { kind: 'paragraph', text: 'Some films have no `box_office_m` value — it is `NULL`, meaning "unknown." Here is the catch that surprises everyone: **NULL is not equal to anything, not even NULL.** So `WHERE box_office_m = NULL` returns *zero* rows, always.' },
    { kind: 'code', sql: "-- WRONG: returns nothing\nSELECT title FROM films WHERE box_office_m = NULL;\n\n-- RIGHT: use IS NULL\nSELECT title FROM films WHERE box_office_m IS NULL;", title: 'Testing for NULL' },
    { kind: 'callout', tone: 'danger', title: 'Always use IS NULL / IS NOT NULL', text: 'Because NULL comparisons yield "unknown" (never true), you must use `IS NULL` and `IS NOT NULL` to test for missing values. `= NULL` and `<> NULL` silently return nothing.' },
    { kind: 'diagram-table', name: 'films (box_office_m)', columns: [{ name: 'title' }, { name: 'box_office_m' }], rows: [['Interstellar', '701.7'], ['The Lighthouse', 'NULL'], ['Aftersun', 'NULL']], highlightColumn: 'box_office_m', caption: 'Two films have unknown box office — only IS NULL finds them.' },

    { kind: 'heading', text: 'Where WHERE fits in execution order' },
    { kind: 'paragraph', text: '`WHERE` runs *before* `SELECT`. That has a practical consequence: you cannot filter on a column alias you defined in `SELECT`, because at the moment `WHERE` runs, that alias does not exist yet.' },
    { kind: 'code', sql: "-- WRONG: 'score' alias isn't available in WHERE yet\nSELECT rating * 10 AS score FROM films WHERE score > 80;\n\n-- RIGHT: repeat the expression, or filter on the raw column\nSELECT rating * 10 AS score FROM films WHERE rating * 10 > 80;", title: 'Aliases are not visible to WHERE' },

    { kind: 'heading', text: 'Performance note' },
    { kind: 'paragraph', text: 'Filtering early is good for speed: `WHERE` shrinks the row set before the database does more work. On large tables, conditions on **indexed** columns are dramatically faster. Wrapping a column in a function (like `WHERE UPPER(genre) = \'DRAMA\'`) can prevent the database from using an index, so prefer plain column comparisons when you can.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Scoping a report to one region, date range, or status.',
      'Finding records that need attention: `WHERE status = \'failed\'`.',
      'Data quality checks: `WHERE email IS NULL` to find incomplete rows.',
      'Search features: `WHERE name LIKE \'%\' || :query || \'%\'`.',
    ] },
  ],

  playground: {
    schemaId: 'films-where',
    seedSql: SEED,
    tables: TABLES,
    starterQuery: `-- Films from 2017 or later, rated above 8
SELECT title, release_year, rating
FROM films
WHERE release_year >= 2017 AND rating > 8.0
ORDER BY rating DESC;`,
    solution: `SELECT title, genre, rating, box_office_m
FROM films
WHERE genre IN ('Sci-Fi', 'Thriller')
  AND box_office_m IS NOT NULL
ORDER BY box_office_m DESC;`,
  },

  exercises: [
    {
      id: 'whr-e1', difficulty: 'easy',
      objective: 'Find every film with a `rating` of 8.5 or higher. Show `title` and `rating`.',
      starter: 'SELECT title, rating\nFROM films;',
      hints: ['Add a `WHERE` clause after `FROM`.', 'Use the `>=` operator: `WHERE rating >= 8.5`.'],
      solution: 'SELECT title, rating\nFROM films\nWHERE rating >= 8.5;',
      explanation: '`WHERE rating >= 8.5` keeps only rows where the condition is true, filtering out everything rated below 8.5.',
    },
    {
      id: 'whr-e2', difficulty: 'easy',
      objective: "Show the `title` and `genre` of all films in the 'Drama' genre.",
      starter: 'SELECT title, genre\nFROM films;',
      hints: ['Text values need single quotes.', "Use `WHERE genre = 'Drama'`."],
      solution: "SELECT title, genre\nFROM films\nWHERE genre = 'Drama';",
      explanation: "Equality on a text column requires the value in single quotes: `genre = 'Drama'`.",
    },
    {
      id: 'whr-m1', difficulty: 'medium',
      objective: 'List films released **between 2014 and 2017** (inclusive) that are **not** Comedies. Show `title`, `release_year`, and `genre`.',
      starter: 'SELECT title, release_year, genre\nFROM films;',
      hints: ['`BETWEEN 2014 AND 2017` covers the year range, both ends included.', "Combine it with `AND genre <> 'Comedy'`."],
      solution: "SELECT title, release_year, genre\nFROM films\nWHERE release_year BETWEEN 2014 AND 2017\n  AND genre <> 'Comedy';",
      explanation: '`BETWEEN` handles the inclusive range; `AND genre <> \'Comedy\'` excludes comedies. Both conditions must hold for a row to pass.',
    },
    {
      id: 'whr-m2', difficulty: 'medium',
      objective: "Find films whose `title` contains the word 'the' anywhere (case doesn't matter for this data — the titles use capital 'The'). Show just the `title`.",
      starter: 'SELECT title\nFROM films;',
      hints: ["`LIKE` with `%` wildcards matches a substring.", "The pattern `'%The%'` matches 'The' anywhere in the title."],
      solution: "SELECT title\nFROM films\nWHERE title LIKE '%The%';",
      explanation: "The `%` wildcards on both sides of 'The' match any characters before and after it, so the pattern finds 'The' as a substring anywhere in the title.",
    },
    {
      id: 'whr-h1', difficulty: 'hard',
      objective: 'Find films that are either **Sci-Fi rated above 8**, or **any film with unknown box office**. Show `title`, `genre`, `rating`, and `box_office_m`.',
      starter: 'SELECT title, genre, rating, box_office_m\nFROM films;',
      hints: ['This is an OR between two groups of conditions.', 'The Sci-Fi test is itself two ANDed conditions — wrap it in parentheses.', 'Unknown box office means `box_office_m IS NULL`.'],
      solution: "SELECT title, genre, rating, box_office_m\nFROM films\nWHERE (genre = 'Sci-Fi' AND rating > 8.0)\n   OR box_office_m IS NULL;",
      explanation: 'The parentheses group the Sci-Fi-and-high-rating test so it acts as one side of the `OR`. The other side, `box_office_m IS NULL`, catches films with unknown box office regardless of genre. Without the parentheses, AND\u2019s higher precedence would change the meaning.',
    },
    {
      id: 'whr-h2', difficulty: 'hard',
      objective: "List films directed by anyone in the set {Denis Villeneuve, Damien Chazelle} that were released after 2015. Use `IN` for the directors. Show `title`, `director`, and `release_year`, newest first.",
      starter: 'SELECT title, director, release_year\nFROM films;',
      hints: ["`IN ('a', 'b')` matches either value — cleaner than two ORs.", 'Add `AND release_year > 2015`.', 'Sort newest first with `ORDER BY release_year DESC`.'],
      solution: "SELECT title, director, release_year\nFROM films\nWHERE director IN ('Denis Villeneuve', 'Damien Chazelle')\n  AND release_year > 2015\nORDER BY release_year DESC;",
      explanation: '`IN` compactly matches either director. The `AND release_year > 2015` further restricts to recent films, and `ORDER BY release_year DESC` puts the newest at the top.',
    },
  ],

  quiz: {
    mcqs: [
      {
        id: 'whr-q1',
        question: 'Where does the `WHERE` clause go in a query?',
        options: ['Before `FROM`', 'After `FROM`, before `ORDER BY`', 'After `ORDER BY`', 'Anywhere you like'],
        correctIndex: 1,
        explanation: 'The clause order is `SELECT ... FROM ... WHERE ... ORDER BY ...`. WHERE sits after FROM and before ORDER BY.',
      },
      {
        id: 'whr-q2',
        question: 'What does `WHERE box_office_m = NULL` return?',
        options: ['Rows where box office is missing', 'Zero rows, always', 'All rows', 'A syntax error'],
        correctIndex: 1,
        explanation: 'NULL is never equal to anything (even NULL), so `= NULL` is never true and returns no rows. Use `IS NULL` instead.',
      },
      {
        id: 'whr-q3',
        question: 'Which condition is equivalent to `rating >= 8 AND rating <= 9`?',
        options: ['`rating IN (8, 9)`', '`rating BETWEEN 8 AND 9`', '`rating LIKE 8`', '`rating = 8 OR 9`'],
        correctIndex: 1,
        explanation: '`BETWEEN 8 AND 9` is inclusive of both bounds, exactly matching `>= 8 AND <= 9`.',
      },
      {
        id: 'whr-q4',
        question: "In `WHERE a = 1 OR b = 2 AND c = 3`, which conditions are grouped together?",
        options: ['`(a = 1 OR b = 2)` then AND c', '`a = 1 OR (b = 2 AND c = 3)`', 'All three with OR', 'It is a syntax error'],
        correctIndex: 1,
        explanation: 'AND has higher precedence than OR, so `b = 2 AND c = 3` binds first, giving `a = 1 OR (b = 2 AND c = 3)`. Use parentheses to override.',
      },
      {
        id: 'whr-q5',
        question: "Which query finds titles starting with 'Dune' or 'Dumbo'?",
        options: ["`WHERE title = 'D%'`", "`WHERE title LIKE 'Du%'`", "`WHERE title IN ('Du%')`", "`WHERE title BETWEEN 'Du'`"],
        correctIndex: 1,
        explanation: "`LIKE 'Du%'` matches any title beginning with 'Du', since `%` stands for any run of following characters.",
      },
      {
        id: 'whr-q6',
        question: 'Why can\'t you use a `SELECT` alias inside `WHERE`?',
        options: ['Aliases are only for display', 'WHERE runs before SELECT, so the alias does not exist yet', 'It would be too slow', 'You can, actually'],
        correctIndex: 1,
        explanation: 'In execution order, WHERE is evaluated before SELECT projects its columns, so any alias defined in SELECT is not yet available to WHERE.',
      },
    ],
    challenges: [
      {
        id: 'whr-c1',
        prompt: "Return the `title` and `rating` of every Thriller (genre = 'Thriller'), highest rating first.",
        solution: "SELECT title, rating FROM films WHERE genre = 'Thriller' ORDER BY rating DESC;",
        hint: "Filter on genre, then ORDER BY rating DESC.",
      },
      {
        id: 'whr-c2',
        prompt: 'Return the `title` and `box_office_m` of films whose box office is **known** (not NULL) and above 400. Show highest first.',
        solution: 'SELECT title, box_office_m FROM films WHERE box_office_m IS NOT NULL AND box_office_m > 400 ORDER BY box_office_m DESC;',
        hint: 'You need IS NOT NULL and a > comparison, combined with AND.',
      },
    ],
  },

  summary: {
    takeaways: [
      '`WHERE` filters rows by keeping only those where the condition is true.',
      'Text literals need single quotes; numbers do not.',
      'Combine conditions with `AND`, `OR`, `NOT` — and parenthesize when mixing AND/OR.',
      '`BETWEEN`, `IN`, and `LIKE` are readable shorthands for common filters.',
      'Test for missing values with `IS NULL` / `IS NOT NULL`, never `= NULL`.',
      '`WHERE` runs before `SELECT`, so it cannot see column aliases.',
    ],
    cheatSheet: [
      { syntax: "WHERE c = 'x'", meaning: 'Keep rows where column `c` equals the text `x`.' },
      { syntax: 'WHERE n >= 10', meaning: 'Numeric comparison (also `<`, `>`, `<=`, `<>`).' },
      { syntax: 'WHERE a AND b', meaning: 'Both conditions must hold.' },
      { syntax: 'WHERE a OR b', meaning: 'Either condition may hold.' },
      { syntax: 'WHERE n BETWEEN 1 AND 9', meaning: 'Inclusive range, both ends included.' },
      { syntax: "WHERE c IN ('a','b')", meaning: 'Column matches any value in the list.' },
      { syntax: "WHERE t LIKE 'A%'", meaning: 'Pattern match; `%` = any chars, `_` = one char.' },
      { syntax: 'WHERE c IS NULL', meaning: 'Column has no value. Use IS NOT NULL for the opposite.' },
    ],
    mistakes: [
      'Writing `= NULL` instead of `IS NULL` — the former silently returns zero rows.',
      'Mixing `AND` and `OR` without parentheses, so precedence changes the meaning unexpectedly.',
      'Forgetting quotes around text values, or quoting numbers that should be bare.',
      'Trying to filter on a `SELECT` alias inside `WHERE`, which fails because WHERE runs first.',
    ],
    bestPractices: [
      'Parenthesize combined AND/OR conditions to make intent explicit and bug-proof.',
      'Prefer `IN (...)` over long chains of `OR` for readability.',
      'Filter on plain columns (not columns wrapped in functions) so indexes can be used.',
      'Be deliberate about NULLs — decide whether missing values should be included or excluded.',
    ],
  },
};
