import type { Lesson } from '../../types/lesson';

/**
 * Module 15 — Stored Procedures (MySQL walkthrough).
 * SQLite can't execute stored procedures, so this lesson uses the read-only
 * walkthrough: MySQL code with authored expected output. The playground config
 * is a minimal placeholder that the viewer replaces with the walkthrough.
 */

const PLACEHOLDER = {
  schemaId: 'noop',
  seedSql: 'CREATE TABLE noop (x INTEGER);',
  tables: [],
  starterQuery: '',
};

export const storedProceduresLesson: Lesson = {
  slug: 'stored-procedures',

  content: [
    { kind: 'paragraph', text: 'A **stored procedure** is a named block of SQL saved *inside* the database and run on demand by name. Instead of sending the same multi-step query from your app every time, you define the logic once on the server and call it — like a function for your database. Procedures can take **parameters**, contain **variables** and **control flow** (`IF`, loops), and bundle several statements into one reusable unit.' },

    { kind: 'callout', tone: 'info', title: 'Why this is a walkthrough', text: 'Stored procedures are a **MySQL server feature** — the in-browser SQLite engine used elsewhere in this course does not support them. So this lesson shows real MySQL code with its expected results in the Walkthrough tab, rather than a live editor. Run these in your own MySQL to see them execute.' },

    { kind: 'heading', text: 'Why stored procedures exist' },
    { kind: 'list', ordered: false, items: [
      '**Reuse** — write complex logic once, call it from anywhere by name.',
      '**Performance** — the server can cache the execution plan; you also send less data over the network (one `CALL` instead of a long query).',
      '**Encapsulation** — apps call a simple procedure without knowing the underlying table details.',
      '**Consistency** — business rules live in one place, so every caller behaves the same.',
    ] },

    { kind: 'heading', text: 'The DELIMITER gotcha' },
    { kind: 'paragraph', text: 'Procedures contain multiple statements separated by semicolons. But the client also uses `;` to mean "end of command." To avoid the client cutting the procedure off at the first inner `;`, you temporarily change the statement delimiter (commonly to `$$`) while defining the procedure, then change it back.' },
    { kind: 'code', sql: "DELIMITER $$\nCREATE PROCEDURE hello()\nBEGIN\n  SELECT 'Hello from a procedure' AS greeting;\nEND$$\nDELIMITER ;", title: 'The DELIMITER pattern' },
    { kind: 'callout', tone: 'danger', title: "Don't forget to reset the delimiter", text: 'After the procedure body, set `DELIMITER ;` back. Forgetting this leaves your session using `$$` as the terminator, which makes every later ordinary statement behave strangely until you fix it.' },

    { kind: 'heading', text: 'Parameters: IN, OUT, INOUT' },
    { kind: 'list', ordered: false, items: [
      '`IN` — input only (the default): the caller passes a value in.',
      '`OUT` — output only: the procedure sets it and the caller reads it back.',
      '`INOUT` — both: passed in, possibly modified, read back.',
    ] },
    { kind: 'paragraph', text: 'You call a procedure with `CALL name(args)`. For `OUT` parameters you pass a session variable (prefixed with `@`) to receive the result.' },

    { kind: 'heading', text: 'Control flow inside procedures' },
    { kind: 'paragraph', text: 'Procedures are procedural, not just declarative: they can declare local variables with `DECLARE`, branch with `IF … THEN … ELSE`, and loop with `WHILE`. This lets them express logic a single SELECT cannot.' },

    { kind: 'heading', text: 'Managing procedures' },
    { kind: 'list', ordered: false, items: [
      '`CALL proc_name(args);` — run a procedure.',
      '`SHOW PROCEDURE STATUS WHERE Db = \'yourdb\';` — list procedures.',
      '`SHOW CREATE PROCEDURE proc_name;` — view a procedure\u2019s definition.',
      '`DROP PROCEDURE IF EXISTS proc_name;` — remove one (needed before redefining).',
    ] },

    { kind: 'heading', text: 'Stored procedures vs application code' },
    { kind: 'paragraph', text: 'Procedures are powerful but not always the right home for logic. They keep business rules close to the data and reduce round-trips, but they can be harder to version-control, test, and debug than application code, and they tie logic to one database. A common modern balance: use procedures for data-intensive operations and integrity-critical rules, keep general business logic in the application.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Encapsulating a multi-step transaction (e.g. transfer funds: debit one account, credit another, log it).',
      'Batch operations run on a schedule (month-end rollups, archiving).',
      'Enforcing complex validation before writes.',
      'Providing a stable, simple interface to a complicated schema.',
    ] },
  ],

  walkthrough: [
    {
      title: 'A simple procedure with no parameters',
      sql: "DELIMITER $$\nCREATE PROCEDURE list_top_films()\nBEGIN\n  SELECT title, rating\n  FROM films\n  WHERE rating >= 8.5\n  ORDER BY rating DESC;\nEND$$\nDELIMITER ;\n\nCALL list_top_films();",
      explanation: 'Defines a procedure that wraps a query, then runs it with `CALL`. The DELIMITER switch lets the inner `;` statements be part of the body rather than ending the CREATE.',
      expected: { columns: ['title', 'rating'], rows: [['Interstellar', 8.7], ['Spirited Away', 8.6], ['Parasite', 8.5], ['Whiplash', 8.5]] },
    },
    {
      title: 'An IN parameter',
      sql: "DELIMITER $$\nCREATE PROCEDURE films_by_genre(IN g VARCHAR(50))\nBEGIN\n  SELECT title, rating\n  FROM films\n  WHERE genre = g\n  ORDER BY rating DESC;\nEND$$\nDELIMITER ;\n\nCALL films_by_genre('Sci-Fi');",
      explanation: 'The `IN g` parameter is supplied at call time and used inside the query. Calling with `\'Sci-Fi\'` filters to that genre — the same procedure serves any genre.',
      expected: { columns: ['title', 'rating'], rows: [['Interstellar', 8.7], ['Dune', 8.0], ['Blade Runner 2049', 8.0], ['Arrival', 7.9]] },
    },
    {
      title: 'An OUT parameter',
      sql: "DELIMITER $$\nCREATE PROCEDURE count_by_genre(IN g VARCHAR(50), OUT n INT)\nBEGIN\n  SELECT COUNT(*) INTO n\n  FROM films\n  WHERE genre = g;\nEND$$\nDELIMITER ;\n\nCALL count_by_genre('Thriller', @count);\nSELECT @count AS thriller_count;",
      explanation: '`SELECT … INTO n` stores the result in the OUT parameter. The caller passes a session variable `@count` to receive it, then reads it with a follow-up SELECT.',
      expected: { columns: ['thriller_count'], rows: [[5]] },
    },
    {
      title: 'Control flow: variables and IF',
      sql: "DELIMITER $$\nCREATE PROCEDURE rating_label(IN film_id INT, OUT label VARCHAR(20))\nBEGIN\n  DECLARE r DECIMAL(3,1);\n  SELECT rating INTO r FROM films WHERE id = film_id;\n  IF r >= 8.5 THEN\n    SET label = 'Excellent';\n  ELSEIF r >= 8.0 THEN\n    SET label = 'Great';\n  ELSE\n    SET label = 'Good';\n  END IF;\nEND$$\nDELIMITER ;\n\nCALL rating_label(11, @lbl);\nSELECT @lbl AS label;",
      explanation: 'A local variable `r` (declared with DECLARE) holds the film\u2019s rating; `IF/ELSEIF/ELSE` sets the OUT label accordingly. Film 11 is Interstellar (8.7), so the label is \u2018Excellent\u2019.',
      expected: { columns: ['label'], rows: [['Excellent']] },
    },
  ],

  playground: PLACEHOLDER,

  exercises: [
    {
      id: 'sp-e1', difficulty: 'easy',
      objective: 'Write a parameterless procedure `list_recent` that selects title and release_year of films from 2018 onward, newest first.',
      starter: "DELIMITER $$\nCREATE PROCEDURE list_recent()\nBEGIN\n  -- your query here\nEND$$\nDELIMITER ;",
      hints: ['Wrap a SELECT … WHERE release_year >= 2018 ORDER BY release_year DESC in the body.', 'Remember the DELIMITER pattern.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE list_recent()\nBEGIN\n  SELECT title, release_year\n  FROM films\n  WHERE release_year >= 2018\n  ORDER BY release_year DESC;\nEND$$\nDELIMITER ;\n\nCALL list_recent();",
      explanation: 'The procedure body holds a single SELECT; CALL runs it. The DELIMITER switch protects the inner semicolon.',
    },
    {
      id: 'sp-e2', difficulty: 'easy',
      objective: 'Write a procedure `films_after(IN yr INT)` that lists title and release_year of films released after the given year.',
      starter: "DELIMITER $$\nCREATE PROCEDURE films_after(IN yr INT)\nBEGIN\n  -- your query here\nEND$$\nDELIMITER ;",
      hints: ['Use the parameter `yr` in `WHERE release_year > yr`.', 'Call it like `CALL films_after(2015);`.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE films_after(IN yr INT)\nBEGIN\n  SELECT title, release_year\n  FROM films\n  WHERE release_year > yr\n  ORDER BY release_year DESC;\nEND$$\nDELIMITER ;\n\nCALL films_after(2015);",
      explanation: 'The IN parameter `yr` is used directly in the WHERE clause, making the procedure reusable for any cutoff year.',
    },
    {
      id: 'sp-m1', difficulty: 'medium',
      objective: 'Write `avg_rating_of(IN g VARCHAR(50), OUT avg_r DECIMAL(3,2))` that returns the average rating of a genre in the OUT parameter.',
      starter: "DELIMITER $$\nCREATE PROCEDURE avg_rating_of(IN g VARCHAR(50), OUT avg_r DECIMAL(3,2))\nBEGIN\n  -- store the average into avg_r\nEND$$\nDELIMITER ;",
      hints: ['Use `SELECT AVG(rating) INTO avg_r FROM films WHERE genre = g;`.', 'Call with a session variable: `CALL avg_rating_of(\'Sci-Fi\', @a); SELECT @a;`.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE avg_rating_of(IN g VARCHAR(50), OUT avg_r DECIMAL(3,2))\nBEGIN\n  SELECT AVG(rating) INTO avg_r\n  FROM films\n  WHERE genre = g;\nEND$$\nDELIMITER ;\n\nCALL avg_rating_of('Sci-Fi', @a);\nSELECT @a AS avg_scifi;",
      explanation: '`SELECT … INTO avg_r` writes the aggregate to the OUT parameter; the caller reads it via the session variable `@a`.',
    },
    {
      id: 'sp-m2', difficulty: 'medium',
      objective: 'Write a procedure `top_n(IN n INT)` that returns the n highest-rated films (title, rating). Use LIMIT with the parameter.',
      starter: "DELIMITER $$\nCREATE PROCEDURE top_n(IN n INT)\nBEGIN\n  -- return the top n films by rating\nEND$$\nDELIMITER ;",
      hints: ['`ORDER BY rating DESC LIMIT n` — MySQL allows a parameter in LIMIT inside a procedure.', 'Call like `CALL top_n(3);`.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE top_n(IN n INT)\nBEGIN\n  SELECT title, rating\n  FROM films\n  ORDER BY rating DESC\n  LIMIT n;\nEND$$\nDELIMITER ;\n\nCALL top_n(3);",
      explanation: 'The parameter `n` drives the LIMIT, so one procedure returns any number of top films the caller requests.',
    },
    {
      id: 'sp-h1', difficulty: 'hard',
      objective: 'Write `classify_film(IN film_id INT, OUT verdict VARCHAR(20))` that sets verdict to \'Hit\' if the film\u2019s box_office_m >= 300, \'Modest\' if it has box office below 300, and \'Unknown\' if box office is NULL. Use IF/ELSEIF/ELSE.',
      starter: "DELIMITER $$\nCREATE PROCEDURE classify_film(IN film_id INT, OUT verdict VARCHAR(20))\nBEGIN\n  DECLARE box DECIMAL(6,1);\n  -- fetch box office, then branch\nEND$$\nDELIMITER ;",
      hints: ['`SELECT box_office_m INTO box FROM films WHERE id = film_id;`.', 'Check `IF box IS NULL THEN … ELSEIF box >= 300 THEN … ELSE …`.', 'Set verdict with SET in each branch.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE classify_film(IN film_id INT, OUT verdict VARCHAR(20))\nBEGIN\n  DECLARE box DECIMAL(6,1);\n  SELECT box_office_m INTO box FROM films WHERE id = film_id;\n  IF box IS NULL THEN\n    SET verdict = 'Unknown';\n  ELSEIF box >= 300 THEN\n    SET verdict = 'Hit';\n  ELSE\n    SET verdict = 'Modest';\n  END IF;\nEND$$\nDELIMITER ;\n\nCALL classify_film(7, @v);\nSELECT @v AS verdict;",
      explanation: 'A local variable holds the box office; the IF chain checks NULL first (since comparisons with NULL are never true), then the numeric thresholds, writing the result to the OUT parameter.',
    },
    {
      id: 'sp-h2', difficulty: 'hard',
      objective: 'Write a procedure `genre_report(IN g VARCHAR(50), OUT films INT, OUT avg_r DECIMAL(3,2))` returning both the count and average rating of a genre via two OUT parameters.',
      starter: "DELIMITER $$\nCREATE PROCEDURE genre_report(IN g VARCHAR(50), OUT films INT, OUT avg_r DECIMAL(3,2))\nBEGIN\n  -- set both OUT params\nEND$$\nDELIMITER ;",
      hints: ['You can fill both in one query: `SELECT COUNT(*), AVG(rating) INTO films, avg_r FROM films WHERE genre = g;`.', 'Call with two session variables and select both.'],
      solution: "DELIMITER $$\nCREATE PROCEDURE genre_report(IN g VARCHAR(50), OUT films INT, OUT avg_r DECIMAL(3,2))\nBEGIN\n  SELECT COUNT(*), AVG(rating)\n  INTO films, avg_r\n  FROM films\n  WHERE genre = g;\nEND$$\nDELIMITER ;\n\nCALL genre_report('Animation', @n, @a);\nSELECT @n AS films, @a AS avg_rating;",
      explanation: 'A single `SELECT … INTO a, b` populates multiple OUT parameters at once — an efficient way to return several scalar results from one procedure.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'sp-q1', question: 'What is a stored procedure?', options: ['A saved query result', 'A named block of SQL stored in the database, run by name', 'A type of table', 'A backup'], correctIndex: 1, explanation: 'A stored procedure is reusable SQL logic saved in the database and invoked with CALL.' },
      { id: 'sp-q2', question: 'Why change the DELIMITER when defining a procedure?', options: ['For speed', 'So inner semicolons don\u2019t prematurely end the CREATE statement', 'To encrypt it', 'It is optional styling'], correctIndex: 1, explanation: 'The client treats ; as end-of-command; switching the delimiter lets the body\u2019s semicolons be part of the procedure.' },
      { id: 'sp-q3', question: 'What does an OUT parameter do?', options: ['Passes a value in', 'Returns a value the caller reads back', 'Sorts results', 'Nothing'], correctIndex: 1, explanation: 'An OUT parameter is set inside the procedure and read by the caller, typically via a session variable.' },
      { id: 'sp-q4', question: 'How do you run a stored procedure?', options: ['`RUN proc()`', '`CALL proc(args)`', '`EXEC proc`', '`SELECT proc`'], correctIndex: 1, explanation: 'CALL proc_name(args) executes a stored procedure in MySQL.' },
      { id: 'sp-q5', question: 'Which statement stores a query result into a variable inside a procedure?', options: ['`SET x = SELECT …`', '`SELECT … INTO x`', '`STORE … IN x`', '`ASSIGN x`'], correctIndex: 1, explanation: 'SELECT … INTO x writes a single-row result into the variable x.' },
      { id: 'sp-q6', question: 'A drawback of putting logic in stored procedures is…', options: ['They are always slower', 'Harder to version-control and test than app code, and tied to one database', 'They cannot use parameters', 'They cannot query tables'], correctIndex: 1, explanation: 'Procedures keep logic near data but are harder to test/version and couple logic to the specific database.' },
    ],
    challenges: [
      { id: 'sp-c1', prompt: 'Write a procedure `by_country(IN c VARCHAR(50))` listing title and rating of films from country c, best first.', solution: "DELIMITER $$\nCREATE PROCEDURE by_country(IN c VARCHAR(50))\nBEGIN\n  SELECT title, rating FROM films WHERE country = c ORDER BY rating DESC;\nEND$$\nDELIMITER ;\n\nCALL by_country('Japan');", hint: 'One IN parameter used in WHERE country = c; wrap in the DELIMITER pattern.' },
      { id: 'sp-c2', prompt: 'Write `total_box(IN g VARCHAR(50), OUT t DECIMAL(8,1))` returning the summed box office of a genre in the OUT param.', solution: "DELIMITER $$\nCREATE PROCEDURE total_box(IN g VARCHAR(50), OUT t DECIMAL(8,1))\nBEGIN\n  SELECT SUM(box_office_m) INTO t FROM films WHERE genre = g;\nEND$$\nDELIMITER ;\n\nCALL total_box('Sci-Fi', @t);\nSELECT @t;", hint: 'SELECT SUM(...) INTO t; read back via a session variable.' },
    ],
  },

  summary: {
    takeaways: [
      'A stored procedure is reusable SQL logic saved in the database, run with `CALL`.',
      'Switch `DELIMITER` while defining one so inner semicolons don\u2019t end the statement early.',
      'Parameters are `IN` (default), `OUT` (returned), or `INOUT` (both).',
      'Procedures support variables (`DECLARE`), branching (`IF`), and loops (`WHILE`).',
      'They reduce round-trips and centralize logic, but are harder to test/version than app code.',
    ],
    cheatSheet: [
      { syntax: 'DELIMITER $$ … END$$ DELIMITER ;', meaning: 'Define a procedure body safely.' },
      { syntax: 'CREATE PROCEDURE p(IN a INT) …', meaning: 'Define with an input parameter.' },
      { syntax: 'OUT x / INOUT x', meaning: 'Return a value / pass-and-return.' },
      { syntax: 'SELECT … INTO var', meaning: 'Store a result in a variable.' },
      { syntax: 'CALL p(args)', meaning: 'Run the procedure.' },
      { syntax: 'DROP PROCEDURE IF EXISTS p', meaning: 'Remove it (before redefining).' },
    ],
    mistakes: [
      'Forgetting to reset `DELIMITER ;` after the body, breaking later statements.',
      'Expecting SQLite (or this course\u2019s browser engine) to run procedures — it can\u2019t; use MySQL.',
      'Using `= NULL` inside procedure logic instead of `IS NULL` when branching.',
      'Putting all business logic in procedures, making it hard to test and version.',
    ],
    bestPractices: [
      'Keep procedures focused; name them for what they do.',
      'Check for NULL branches before numeric comparisons in control flow.',
      '`DROP PROCEDURE IF EXISTS` before `CREATE` so scripts are re-runnable.',
      'Reserve procedures for data-intensive or integrity-critical logic; keep general logic in the app.',
    ],
  },
};
