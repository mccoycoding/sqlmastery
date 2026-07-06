import type { Lesson } from '../../types/lesson';
import { FILMS_EXT_SEED, FILMS_EXT_TABLES } from './_filmsExtended';

/** Module 5 — HAVING vs WHERE. The classic filter-before vs filter-after distinction. */
export const havingLesson: Lesson = {
  slug: 'having-vs-where',

  content: [
    { kind: 'paragraph', text: 'You already know `WHERE` filters rows. But once you `GROUP BY`, a new question appears: how do you filter the **groups** themselves — say, "only directors with 3 or more films"? You cannot use `WHERE` for that, because the count does not exist until after grouping. That is exactly what `HAVING` is for.' },

    { kind: 'heading', text: 'The one-sentence rule' },
    { kind: 'callout', tone: 'info', title: 'Remember this', text: '`WHERE` filters **rows before grouping**. `HAVING` filters **groups after grouping**. If your condition uses an aggregate like `COUNT(*)` or `AVG(...)`, it belongs in `HAVING`.' },

    { kind: 'heading', text: 'Why WHERE can\'t do it' },
    { kind: 'paragraph', text: 'Execution order is the key. `WHERE` runs *before* `GROUP BY`, so at that moment there are no groups and no counts yet — just individual rows. `HAVING` runs *after* `GROUP BY`, once each group and its aggregates exist.' },
    { kind: 'diagram-flow', activeStep: 'HAVING', caption: 'WHERE (row filter) → GROUP BY (form groups) → HAVING (group filter) → SELECT.' },
    { kind: 'code', sql: "-- WRONG: COUNT(*) doesn't exist yet at WHERE time\nSELECT director, COUNT(*) AS films\nFROM films\nWHERE COUNT(*) >= 3      -- error!\nGROUP BY director;", title: 'This fails' },
    { kind: 'code', sql: "-- RIGHT: filter the groups with HAVING\nSELECT director, COUNT(*) AS films\nFROM films\nGROUP BY director\nHAVING COUNT(*) >= 3;", title: 'This works' },

    { kind: 'heading', text: 'Using both together' },
    { kind: 'paragraph', text: 'A query often needs both: `WHERE` to choose which rows to consider, then `HAVING` to keep only the qualifying groups. They are not rivals — they do different jobs at different stages.' },
    { kind: 'code', sql: "SELECT director,\n       COUNT(*) AS films,\n       ROUND(AVG(rating), 2) AS avg_rating\nFROM films\nWHERE release_year >= 2010      -- rows: only recent films\nGROUP BY director\nHAVING AVG(rating) >= 8.0        -- groups: only strong directors\nORDER BY avg_rating DESC;", title: 'WHERE and HAVING, each doing its job' },
    { kind: 'list', ordered: true, items: [
      '`WHERE release_year >= 2010` drops old films before grouping.',
      '`GROUP BY director` forms one group per director from what remains.',
      '`HAVING AVG(rating) >= 8.0` keeps only directors whose recent films average 8.0+.',
      '`ORDER BY` sorts the surviving groups.',
    ] },

    { kind: 'heading', text: 'A useful heuristic' },
    { kind: 'callout', tone: 'tip', title: 'Which clause?', text: 'Ask: "does my condition reference an aggregate?" If yes (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) → `HAVING`. If it references a plain column value of an individual row → `WHERE`. When both apply, put each condition where it belongs.' },

    { kind: 'heading', text: 'Performance angle' },
    { kind: 'paragraph', text: 'Prefer `WHERE` whenever a condition *can* go there. Filtering rows early means fewer rows to group and aggregate, which is faster. Only push a condition to `HAVING` when it genuinely depends on an aggregate. A common anti-pattern is putting a plain-column filter in `HAVING` — it still works, but it wastes effort grouping rows you could have discarded up front.' },
    { kind: 'code', sql: "-- Works, but wasteful: country is a row value, not an aggregate\nSELECT genre, COUNT(*) FROM films\nGROUP BY genre\nHAVING country = 'USA';   -- (and invalid in strict SQL anyway)\n\n-- Better: filter rows first\nSELECT genre, COUNT(*) FROM films\nWHERE country = 'USA'\nGROUP BY genre;", title: 'Put row filters in WHERE' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      '"Customers who placed more than 5 orders" → `HAVING COUNT(*) > 5`.',
      '"Products whose total revenue exceeds $10k" → `HAVING SUM(revenue) > 10000`.',
      '"Days with average response time above target" → `HAVING AVG(ms) > 200`.',
      'Cohort filtering: keep only groups that meet a threshold.',
    ] },
  ],

  playground: {
    schemaId: 'films-ext',
    seedSql: FILMS_EXT_SEED,
    tables: FILMS_EXT_TABLES,
    starterQuery: `-- Directors with 3+ films
SELECT director,
       COUNT(*) AS films,
       ROUND(AVG(rating), 2) AS avg_rating
FROM films
GROUP BY director
HAVING COUNT(*) >= 3
ORDER BY films DESC;`,
    solution: `SELECT genre,
       COUNT(*) AS films,
       ROUND(AVG(rating), 2) AS avg_rating
FROM films
WHERE release_year >= 2010
GROUP BY genre
HAVING COUNT(*) >= 2 AND AVG(rating) >= 8.0
ORDER BY avg_rating DESC;`,
  },

  exercises: [
    {
      id: 'hav-e1', difficulty: 'easy',
      objective: 'Show each `genre` and its film count, but only genres with **more than 2** films.',
      starter: 'SELECT genre, COUNT(*) AS films\nFROM films\nGROUP BY genre;',
      hints: ['The condition uses COUNT(*), an aggregate — so it goes in HAVING.', 'Add `HAVING COUNT(*) > 2`.'],
      solution: 'SELECT genre, COUNT(*) AS films\nFROM films\nGROUP BY genre\nHAVING COUNT(*) > 2;',
      explanation: 'The count only exists after grouping, so filtering on it requires HAVING, which runs post-GROUP BY.',
    },
    {
      id: 'hav-e2', difficulty: 'easy',
      objective: 'Show each `country` and its film count, keeping only countries with **at least 3** films.',
      starter: 'SELECT country, COUNT(*) AS films\nFROM films\nGROUP BY country;',
      hints: ['"At least 3" is `>= 3`.', 'It references COUNT(*), so use HAVING.'],
      solution: 'SELECT country, COUNT(*) AS films\nFROM films\nGROUP BY country\nHAVING COUNT(*) >= 3;',
      explanation: 'HAVING COUNT(*) >= 3 keeps only country groups whose size meets the threshold.',
    },
    {
      id: 'hav-m1', difficulty: 'medium',
      objective: 'List directors whose **average rating** is 8.2 or higher. Show `director` and `avg_rating` (2 decimals), best first.',
      starter: 'SELECT director, ROUND(AVG(rating),2) AS avg_rating\nFROM films\nGROUP BY director;',
      hints: ['AVG(rating) is an aggregate → HAVING.', 'Use `HAVING AVG(rating) >= 8.2`.', 'Order by avg_rating descending.'],
      solution: 'SELECT director, ROUND(AVG(rating), 2) AS avg_rating\nFROM films\nGROUP BY director\nHAVING AVG(rating) >= 8.2\nORDER BY avg_rating DESC;',
      explanation: 'HAVING evaluates the per-director average and keeps only directors clearing 8.2.',
    },
    {
      id: 'hav-m2', difficulty: 'medium',
      objective: "Among films released in 2015 or later, show genres that have 2+ such films. Show `genre` and the count `films`.",
      starter: 'SELECT genre, COUNT(*) AS films\nFROM films\nGROUP BY genre;',
      hints: ['The year filter is a row condition → WHERE.', 'The "2+ films" filter is an aggregate → HAVING.', 'You need both clauses.'],
      solution: 'SELECT genre, COUNT(*) AS films\nFROM films\nWHERE release_year >= 2015\nGROUP BY genre\nHAVING COUNT(*) >= 2;',
      explanation: 'WHERE narrows to recent films before grouping; HAVING then keeps only genres with two or more of those recent films.',
    },
    {
      id: 'hav-h1', difficulty: 'hard',
      objective: 'Find directors who have made films in **more than one genre**. Show `director` and the distinct genre count `genres`, most versatile first.',
      starter: 'SELECT director\nFROM films\nGROUP BY director;',
      hints: ['Count distinct genres per director with `COUNT(DISTINCT genre)`.', 'Keep only those above 1 with HAVING.', 'Order by the genre count descending.'],
      solution: 'SELECT director, COUNT(DISTINCT genre) AS genres\nFROM films\nGROUP BY director\nHAVING COUNT(DISTINCT genre) > 1\nORDER BY genres DESC;',
      explanation: 'COUNT(DISTINCT genre) measures how many different genres each director worked in; HAVING > 1 keeps only the versatile ones.',
    },
    {
      id: 'hav-h2', difficulty: 'hard',
      objective: 'Among USA films, list genres whose **total box office** exceeds 500 (million). Show `genre` and `total_box` (1 decimal), biggest first.',
      starter: 'SELECT genre, SUM(box_office_m) AS total_box\nFROM films\nGROUP BY genre;',
      hints: ['Restrict to USA with WHERE before grouping.', 'SUM(box_office_m) is the aggregate for HAVING.', 'HAVING SUM(box_office_m) > 500, then order descending.'],
      solution: "SELECT genre, ROUND(SUM(box_office_m), 1) AS total_box\nFROM films\nWHERE country = 'USA'\nGROUP BY genre\nHAVING SUM(box_office_m) > 500\nORDER BY total_box DESC;",
      explanation: 'WHERE limits to USA rows; grouping totals box office per genre; HAVING keeps only genres clearing the 500M bar.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'hav-q1', question: 'What is the core difference between WHERE and HAVING?', options: ['WHERE is faster', 'WHERE filters rows before grouping; HAVING filters groups after', 'They are identical', 'HAVING only works on text'], correctIndex: 1, explanation: 'WHERE acts on individual rows pre-grouping; HAVING acts on aggregated groups post-grouping.' },
      { id: 'hav-q2', question: 'Which clause can reference `COUNT(*)`?', options: ['WHERE', 'HAVING', 'Both', 'Neither'], correctIndex: 1, explanation: 'Aggregates like COUNT(*) only exist after grouping, so only HAVING can reference them.' },
      { id: 'hav-q3', question: 'Why does `WHERE COUNT(*) > 3` fail?', options: ['Syntax typo', 'COUNT(*) does not exist yet when WHERE runs', 'COUNT needs a column', 'It actually works'], correctIndex: 1, explanation: 'WHERE executes before GROUP BY, so no counts exist to compare against.' },
      { id: 'hav-q4', question: 'A filter on a plain column value (not an aggregate) belongs in…', options: ['HAVING', 'WHERE', 'ORDER BY', 'SELECT'], correctIndex: 1, explanation: 'Row-level conditions go in WHERE; pushing them to HAVING wastes grouping effort.' },
      { id: 'hav-q5', question: 'In a query with both, which runs first?', options: ['HAVING', 'WHERE', 'Simultaneously', 'Depends on the database'], correctIndex: 1, explanation: 'Execution order is WHERE → GROUP BY → HAVING, so WHERE always runs first.' },
      { id: 'hav-q6', question: 'Best clause for "directors with average rating above 8"?', options: ['`WHERE rating > 8`', '`HAVING AVG(rating) > 8`', '`WHERE AVG(rating) > 8`', '`ORDER BY rating`'], correctIndex: 1, explanation: 'The condition uses AVG, an aggregate over each group, so it belongs in HAVING.' },
    ],
    challenges: [
      { id: 'hav-c1', prompt: 'Show genres with more than 3 films: `genre` and count `films`.', solution: 'SELECT genre, COUNT(*) AS films FROM films GROUP BY genre HAVING COUNT(*) > 3;', hint: 'GROUP BY genre, then HAVING COUNT(*) > 3.' },
      { id: 'hav-c2', prompt: "Among films from 2015 onward, show directors with 2+ such films: `director` and count `films`.", solution: 'SELECT director, COUNT(*) AS films FROM films WHERE release_year >= 2015 GROUP BY director HAVING COUNT(*) >= 2;', hint: 'WHERE for the year, HAVING for the count.' },
    ],
  },

  summary: {
    takeaways: [
      '`WHERE` filters rows *before* grouping; `HAVING` filters groups *after*.',
      'Conditions using aggregates (`COUNT`, `SUM`, `AVG`…) must go in `HAVING`.',
      'Row-level conditions belong in `WHERE` — it is more efficient.',
      'Queries commonly use both, each at its own stage.',
      'Execution order: `WHERE → GROUP BY → HAVING`.',
    ],
    cheatSheet: [
      { syntax: 'WHERE col = x', meaning: 'Filter individual rows before grouping.' },
      { syntax: 'HAVING COUNT(*) > n', meaning: 'Keep groups whose size exceeds `n`.' },
      { syntax: 'HAVING AVG(c) >= x', meaning: 'Keep groups whose average meets a threshold.' },
      { syntax: 'WHERE … GROUP BY … HAVING …', meaning: 'Row filter, then group, then group filter.' },
    ],
    mistakes: [
      'Putting an aggregate condition in `WHERE` — it fails because aggregates do not exist yet.',
      'Putting a plain row condition in `HAVING` — it works but is wasteful and sometimes invalid.',
      'Assuming HAVING replaces WHERE — they coexist and serve different stages.',
    ],
    bestPractices: [
      'Default to `WHERE`; reach for `HAVING` only when the condition needs an aggregate.',
      'Filter rows early with `WHERE` to shrink the work before grouping.',
      'Keep each condition in the clause that matches its stage for clarity and speed.',
    ],
  },
};
