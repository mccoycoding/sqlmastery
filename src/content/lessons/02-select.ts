import type { Lesson } from '../../types/lesson';

/**
 * Module 2 — SELECT Statements.
 * Dataset: a small `films` table (approachable, self-explanatory columns) so
 * learners can reason about results without domain knowledge.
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
  (12,'Knives Out','Rian Johnson',2019,130,'Comedy',7.9,312.9);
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

export const selectLesson: Lesson = {
  slug: 'select',

  content: [
    { kind: 'paragraph', text: 'A database is just tables of rows and columns — like a spreadsheet you talk to. The `SELECT` statement is how you *ask it a question* and get rows back. Almost everything else in SQL builds on top of it, so this is the single most important statement to get comfortable with.' },

    { kind: 'heading', text: 'The mental model' },
    { kind: 'paragraph', text: 'Every `SELECT` answers one question: "which columns, from which table, do I want to see?" You name the columns, name the table, and the database hands back a result grid. Nothing is changed or saved — reading data never alters it.' },
    { kind: 'diagram-table', name: 'films', columns: [{ name: 'id', isKey: true }, { name: 'title' }, { name: 'director' }, { name: 'release_year' }, { name: 'genre' }, { name: 'rating' }], rows: [[1, 'Spirited Away', 'Miyazaki', 2001, 'Animation', 8.6], [2, 'Parasite', 'Bong Joon-ho', 2019, 'Thriller', 8.5]], caption: 'The films table: each row is one film, each column one attribute.' },

    { kind: 'heading', text: 'Basic syntax' },
    { kind: 'paragraph', text: 'The simplest query names columns and a table:' },
    { kind: 'code', sql: 'SELECT title, rating\nFROM films;', title: 'Two columns from every row' },
    { kind: 'paragraph', text: 'Read it as: "select the `title` and `rating` columns, from the `films` table." The order you list columns is the order they appear in the result.' },

    { kind: 'heading', text: 'Selecting everything' },
    { kind: 'paragraph', text: 'The star `*` is shorthand for "all columns":' },
    { kind: 'code', sql: 'SELECT *\nFROM films;', title: 'Every column, every row' },
    { kind: 'callout', tone: 'warning', title: 'Use * sparingly', text: 'It is great for exploring, but in real queries name the columns you actually need. `SELECT *` pulls data you may not want, breaks when the table changes shape, and hides your intent from anyone reading the query later.' },

    { kind: 'heading', text: 'Computed columns and expressions' },
    { kind: 'paragraph', text: 'Columns do not have to come straight from the table — you can compute new ones inline. Here we turn runtime in minutes into hours:' },
    { kind: 'code', sql: 'SELECT title,\n       runtime_min,\n       runtime_min / 60.0 AS runtime_hours\nFROM films;', title: 'A derived column' },
    { kind: 'paragraph', text: 'The `AS` keyword gives the computed column a readable name (an *alias*). Without it, the header would be the raw expression. You will go deep on aliasing in a later module — for now, just know `AS` renames a column in the output.' },

    { kind: 'heading', text: 'Removing duplicates with DISTINCT' },
    { kind: 'paragraph', text: 'Sometimes you only care about the *unique* values in a column. `DISTINCT` collapses duplicates:' },
    { kind: 'code', sql: 'SELECT DISTINCT genre\nFROM films;', title: 'Each genre once' },
    { kind: 'paragraph', text: 'Without `DISTINCT`, this returns one row per film (with genres repeating). With it, you get the set of genres present — no repeats.' },

    { kind: 'heading', text: 'Sorting results with ORDER BY' },
    { kind: 'paragraph', text: 'Databases return rows in no guaranteed order unless you ask. `ORDER BY` sorts them:' },
    { kind: 'code', sql: 'SELECT title, rating\nFROM films\nORDER BY rating DESC;', title: 'Highest-rated first' },
    { kind: 'list', ordered: false, items: [
      '`ASC` sorts ascending (smallest first) — this is the default.',
      '`DESC` sorts descending (largest first).',
      'You can sort by multiple columns: `ORDER BY genre, rating DESC` groups by genre, then ranks within each.',
    ] },

    { kind: 'heading', text: 'Where SELECT fits in execution order' },
    { kind: 'paragraph', text: 'Here is a subtlety that trips up beginners: you *write* `SELECT` first, but the database *runs* it late. It figures out the source rows first, then decides which columns to project. This matters once you add filtering and grouping.' },
    { kind: 'diagram-flow', activeStep: 'SELECT', caption: 'You write SELECT first, but it executes after FROM. ORDER BY runs last.' },
    { kind: 'callout', tone: 'tip', title: 'Why this matters later', text: 'Because `SELECT` runs after `FROM` and `WHERE`, you cannot filter on a column alias in `WHERE` (the alias does not exist yet). But you *can* sort by it in `ORDER BY`, which runs after `SELECT`. Keep this in your back pocket.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Pulling a report: "show me each order id, customer, and total."',
      'Feeding a dashboard: selecting just the columns a chart needs.',
      'Exploring a new table: `SELECT * FROM table LIMIT 10` to peek at the shape.',
      'Deriving values: computing margins, durations, or full names from parts.',
    ] },
  ],

  playground: {
    schemaId: 'films',
    seedSql: SEED,
    tables: TABLES,
    starterQuery: `-- Try me, then experiment!
SELECT title, director, rating
FROM films
ORDER BY rating DESC;`,
    solution: `SELECT title, genre, release_year, rating
FROM films
ORDER BY release_year DESC, rating DESC;`,
  },

  exercises: [
    {
      id: 'sel-e1', difficulty: 'easy',
      objective: 'Select just the `title` and `genre` columns for every film.',
      starter: 'SELECT\nFROM films;',
      hints: ['Name the two columns after `SELECT`, separated by a comma.', 'The table name goes after `FROM`.'],
      solution: 'SELECT title, genre\nFROM films;',
      explanation: 'Listing `title, genre` after `SELECT` projects only those two columns; `FROM films` names the source table.',
    },
    {
      id: 'sel-e2', difficulty: 'easy',
      objective: 'List every distinct `director` in the table (no duplicates).',
      starter: 'SELECT director\nFROM films;',
      hints: ['A director can appear on more than one film.', 'Add `DISTINCT` right after `SELECT`.'],
      solution: 'SELECT DISTINCT director\nFROM films;',
      explanation: '`DISTINCT` collapses repeated values, so directors with multiple films (like Villeneuve and Chazelle) appear once.',
    },
    {
      id: 'sel-m1', difficulty: 'medium',
      objective: 'Show each film\'s `title` and `runtime_min`, sorted from longest to shortest.',
      starter: 'SELECT title, runtime_min\nFROM films;',
      hints: ['Longest first means descending order.', 'Use `ORDER BY runtime_min DESC`.'],
      solution: 'SELECT title, runtime_min\nFROM films\nORDER BY runtime_min DESC;',
      explanation: '`ORDER BY runtime_min DESC` sorts the longest runtimes to the top. Interstellar (169 min) leads.',
    },
    {
      id: 'sel-m2', difficulty: 'medium',
      objective: 'Add a computed column `decade` that is the `release_year` rounded down to its decade (e.g. 2001 → 2000). Show `title`, `release_year`, and `decade`.',
      starter: 'SELECT title, release_year\nFROM films;',
      hints: ['Integer division by 10, then multiply back by 10, floors to the decade.', 'Use `AS decade` to name the new column.'],
      solution: 'SELECT title,\n       release_year,\n       (release_year / 10) * 10 AS decade\nFROM films;',
      explanation: 'Integer division `release_year / 10` drops the ones digit; multiplying by 10 restores it as zero, giving the decade. `AS decade` names the output column.',
    },
    {
      id: 'sel-h1', difficulty: 'hard',
      objective: 'Show `title`, `rating`, and `box_office_m`, sorted by `genre` alphabetically and then by `rating` (highest first) within each genre.',
      starter: 'SELECT title, rating, box_office_m\nFROM films;',
      hints: ['You can sort by more than one column — list them comma-separated.', 'Genre ascending, rating descending: `ORDER BY genre, rating DESC`.'],
      solution: 'SELECT title, rating, box_office_m\nFROM films\nORDER BY genre, rating DESC;',
      explanation: 'The first sort key (`genre`) groups films alphabetically by genre; the second (`rating DESC`) ranks films within each genre from best to worst.',
    },
    {
      id: 'sel-h2', difficulty: 'hard',
      objective: 'Produce a single column called `summary` that reads like "Parasite (2019) — 8.5★" for each film, sorted by rating descending.',
      starter: 'SELECT title, release_year, rating\nFROM films;',
      hints: ['SQLite concatenates strings with the `||` operator.', 'You will need to mix text literals with column values: `title || \' (\' || release_year || \')...\'`.', 'Wrap it all in one expression and alias it `AS summary`.'],
      solution: "SELECT title || ' (' || release_year || ') — ' || rating || '★' AS summary\nFROM films\nORDER BY rating DESC;",
      explanation: "The `||` operator glues strings and column values together. Each literal (like ' (' and ')★') is quoted; columns are bare. The whole expression is aliased `summary`. You'll learn dedicated string functions in a later module.",
    },
  ],

  quiz: {
    mcqs: [
      {
        id: 'sel-q1',
        question: 'What does `SELECT *` return?',
        options: ['The first row only', 'All columns of the matching rows', 'A count of rows', 'Only the primary key column'],
        correctIndex: 1,
        explanation: 'The `*` is shorthand for "all columns." It returns every column for each row the query produces.',
      },
      {
        id: 'sel-q2',
        question: 'Which keyword removes duplicate values from the result?',
        options: ['`UNIQUE`', '`DISTINCT`', '`DEDUPE`', '`ONLY`'],
        correctIndex: 1,
        explanation: '`DISTINCT`, placed right after `SELECT`, collapses duplicate rows/values so each appears once.',
      },
      {
        id: 'sel-q3',
        question: 'By default, `ORDER BY column` sorts in which direction?',
        options: ['Descending (largest first)', 'Random order', 'Ascending (smallest first)', 'Insertion order'],
        correctIndex: 2,
        explanation: 'Ascending (`ASC`) is the default. You must write `DESC` explicitly to sort largest-first.',
      },
      {
        id: 'sel-q4',
        question: 'What does `AS` do in `SELECT runtime_min / 60.0 AS hours`?',
        options: ['Casts the value to text', 'Filters the rows', 'Renames the output column to `hours`', 'Rounds the result'],
        correctIndex: 2,
        explanation: '`AS` assigns an alias — a readable name — to a column or expression in the result set.',
      },
      {
        id: 'sel-q5',
        question: 'Although you write `SELECT` first, when does it execute relative to `FROM`?',
        options: ['Before FROM', 'After FROM', 'At the same time', 'It never executes'],
        correctIndex: 1,
        explanation: 'The database resolves `FROM` (and `WHERE`) first to determine the rows, then `SELECT` projects the chosen columns.',
      },
      {
        id: 'sel-q6',
        question: 'Which query returns films sorted by rating from highest to lowest?',
        options: ['`SELECT * FROM films ORDER BY rating`', '`SELECT * FROM films ORDER BY rating DESC`', '`SELECT * FROM films SORT rating DESC`', '`SELECT DESC rating FROM films`'],
        correctIndex: 1,
        explanation: '`ORDER BY rating DESC` sorts descending. Plain `ORDER BY rating` would sort ascending (lowest first).',
      },
    ],
    challenges: [
      {
        id: 'sel-c1',
        prompt: 'Return the `title` and `rating` of every film, sorted by rating from highest to lowest.',
        solution: 'SELECT title, rating FROM films ORDER BY rating DESC;',
        hint: 'Two columns, then ORDER BY rating DESC.',
      },
      {
        id: 'sel-c2',
        prompt: 'Return the distinct list of `genre` values present in the table.',
        solution: 'SELECT DISTINCT genre FROM films;',
        hint: 'DISTINCT on a single column gives its unique set.',
      },
    ],
  },

  summary: {
    takeaways: [
      '`SELECT columns FROM table` is the foundation of every read query.',
      'Use `*` to explore, but name explicit columns in real queries.',
      '`DISTINCT` returns unique values; `ORDER BY ... ASC|DESC` sorts them.',
      'You can compute new columns inline and name them with `AS`.',
      '`SELECT` is written first but executes after `FROM` — which matters once you add filters.',
    ],
    cheatSheet: [
      { syntax: 'SELECT a, b FROM t', meaning: 'Return columns `a` and `b` from table `t`.' },
      { syntax: 'SELECT * FROM t', meaning: 'Return all columns.' },
      { syntax: 'SELECT DISTINCT c FROM t', meaning: 'Return unique values of `c`.' },
      { syntax: 'SELECT expr AS name', meaning: 'Compute `expr` and label it `name`.' },
      { syntax: 'ORDER BY c ASC', meaning: 'Sort by `c`, smallest first (default).' },
      { syntax: 'ORDER BY c DESC', meaning: 'Sort by `c`, largest first.' },
      { syntax: 'ORDER BY a, b DESC', meaning: 'Sort by `a`, then by `b` descending within ties.' },
    ],
    mistakes: [
      'Assuming rows come back in a predictable order without an `ORDER BY`. They do not — order is not guaranteed unless you ask.',
      'Reaching for `SELECT *` in production queries, which drags along unneeded columns and breaks when the schema changes.',
      'Forgetting that a column alias defined in `SELECT` cannot be used in `WHERE` (it does not exist yet at that stage).',
    ],
    bestPractices: [
      'Name the exact columns you need — it documents intent and is more efficient.',
      'Always add `ORDER BY` when order matters to the reader or a downstream chart.',
      'Use clear aliases (`AS revenue`) so result headers are self-explanatory.',
      'When exploring an unfamiliar table, start with `SELECT * FROM t LIMIT 10` to see its shape cheaply.',
    ],
  },
};
