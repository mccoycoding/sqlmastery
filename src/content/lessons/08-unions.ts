import type { Lesson } from '../../types/lesson';
import { SHOP_SEED, SHOP_TABLES } from './_shop';

/** Module 8 — UNIONs. Stacking result sets vertically. */
export const unionsLesson: Lesson = {
  slug: 'unions',

  content: [
    { kind: 'paragraph', text: 'A JOIN glues tables together **side by side**, adding columns. A `UNION` stacks result sets **on top of each other**, adding rows. Use it when you have two queries that produce the same *shape* of output and you want them combined into one list — for example, "all cities where we have customers, plus all cities we ship to."' },

    { kind: 'heading', text: 'The mental model' },
    { kind: 'paragraph', text: 'Think of two spreadsheets with identical column headers. `UNION` pours the rows of the second under the rows of the first, producing one longer list. The only hard requirement: both queries must return the **same number of columns**, in the same order, with compatible types.' },

    { kind: 'heading', text: 'UNION vs UNION ALL' },
    { kind: 'code', sql: "SELECT city FROM customers\nUNION\nSELECT 'Berlin'\nUNION\nSELECT 'London';", title: 'UNION removes duplicates' },
    { kind: 'paragraph', text: 'Plain `UNION` **removes duplicate rows** across the combined result — London appears once even though it is both a customer city and listed again. `UNION ALL` keeps **every** row, duplicates included:' },
    { kind: 'code', sql: "SELECT city FROM customers\nUNION ALL\nSELECT 'London';", title: 'UNION ALL keeps duplicates' },
    { kind: 'callout', tone: 'tip', title: 'Prefer UNION ALL when you can', text: 'Removing duplicates costs work — the database must sort and compare every row. If you know the sets cannot overlap (or you *want* duplicates), use `UNION ALL`; it is faster. Reach for plain `UNION` only when deduplication is actually needed.' },

    { kind: 'heading', text: 'The column-count rule' },
    { kind: 'code', sql: "-- WRONG: 2 columns unioned with 1 column\nSELECT name, city FROM customers\nUNION\nSELECT name FROM products;   -- error\n\n-- RIGHT: matching column counts\nSELECT name FROM customers\nUNION\nSELECT name FROM products;", title: 'Both sides must have the same columns' },
    { kind: 'callout', tone: 'danger', title: 'Same shape, or it fails', text: 'Every `SELECT` in a UNION must produce the same number of columns. The **column names come from the first query** — later queries\u2019 names are ignored. Types should be compatible; mixing a number and text in the same position can produce surprising coercions.' },

    { kind: 'heading', text: 'Labelling where each row came from' },
    { kind: 'paragraph', text: 'A common trick: add a constant column identifying the source, so the combined list stays interpretable.' },
    { kind: 'code', sql: "SELECT name AS label, 'customer' AS type FROM customers\nUNION ALL\nSELECT name, 'product' FROM products\nORDER BY type, label;", title: 'Tag each row with its origin' },
    { kind: 'paragraph', text: 'Notice the `ORDER BY` at the very end — it applies to the **whole** combined result, not just the last query. You only write it once, after the final SELECT.' },

    { kind: 'heading', text: 'A realistic use: a unified activity list' },
    { kind: 'paragraph', text: 'UNION shines when assembling one feed from several sources of the same shape — e.g. combining different event types into a single timeline, or merging this year\u2019s and last year\u2019s archived tables.' },
    { kind: 'code', sql: "SELECT id AS ref, order_date AS date, status FROM orders\nWHERE status = 'shipped'\nUNION ALL\nSELECT id, order_date, status FROM orders\nWHERE status = 'pending'\nORDER BY date;", title: 'Combining filtered slices into one list' },

    { kind: 'heading', text: 'UNION vs JOIN — do not confuse them' },
    { kind: 'list', ordered: false, items: [
      '**JOIN** adds **columns** — it widens rows by matching keys across tables.',
      '**UNION** adds **rows** — it lengthens the list by stacking same-shaped results.',
      'If you are combining *related* tables to see more attributes, you want a JOIN. If you are appending *similar* lists, you want a UNION.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Merging split/archived tables (e.g. orders_2022 + orders_2023).',
      'Building a combined feed from several event sources.',
      'Producing a single de-duplicated list of values from multiple columns or tables.',
      'Emulating a FULL OUTER JOIN in databases that lack it (UNION of a LEFT and a RIGHT join).',
    ] },
  ],

  playground: {
    schemaId: 'shop',
    seedSql: SHOP_SEED,
    tables: SHOP_TABLES,
    starterQuery: `-- A single list of all names, tagged by source
SELECT name AS label, 'customer' AS type FROM customers
UNION ALL
SELECT name, 'product' FROM products
ORDER BY type, label;`,
    solution: `SELECT city FROM customers
UNION
SELECT category FROM products
ORDER BY city;`,
  },

  exercises: [
    {
      id: 'uni-e1', difficulty: 'easy',
      objective: 'Produce one list containing every customer `name` and every product `name`, in a single column. Duplicates are fine.',
      starter: 'SELECT name FROM customers;',
      hints: ['Stack the two queries with UNION ALL.', 'Both sides select a single `name` column.'],
      solution: 'SELECT name FROM customers\nUNION ALL\nSELECT name FROM products;',
      explanation: 'UNION ALL appends the product names below the customer names into one column.',
    },
    {
      id: 'uni-e2', difficulty: 'easy',
      objective: 'List the **distinct** set of cities from customers combined with a literal row for \'Tokyo\'. One `city` column, no duplicates.',
      starter: "SELECT city FROM customers;",
      hints: ["Use plain UNION (not UNION ALL) to remove duplicates.", "Add `UNION SELECT 'Tokyo'`."],
      solution: "SELECT city FROM customers\nUNION\nSELECT 'Tokyo';",
      explanation: 'Plain UNION deduplicates; the literal SELECT contributes the single extra city.',
    },
    {
      id: 'uni-m1', difficulty: 'medium',
      objective: "Build a combined list of every `city` (from customers) and every `category` (from products), de-duplicated, in one column named `value`, sorted alphabetically.",
      starter: 'SELECT city FROM customers;',
      hints: ['The first query\u2019s column name becomes the result name — alias it `AS value`.', 'UNION (dedup) the two single-column queries.', 'One `ORDER BY value` at the very end.'],
      solution: 'SELECT city AS value FROM customers\nUNION\nSELECT category FROM products\nORDER BY value;',
      explanation: 'Both queries yield one column; UNION merges and dedups them; the trailing ORDER BY sorts the whole combined list. The alias on the first query names the output.',
    },
    {
      id: 'uni-m2', difficulty: 'medium',
      objective: "Produce a list of order references tagged by status group: shipped orders labeled 'done', everything else labeled 'open'. Columns: `order_id`, `state`.",
      starter: "SELECT id AS order_id FROM orders;",
      hints: ["Two SELECTs: one WHERE status = 'shipped' with literal 'done', one WHERE status <> 'shipped' with 'open'.", 'Combine with UNION ALL (no overlap, so ALL is fine and faster).'],
      solution: "SELECT id AS order_id, 'done' AS state FROM orders WHERE status = 'shipped'\nUNION ALL\nSELECT id, 'open' FROM orders WHERE status <> 'shipped'\nORDER BY order_id;",
      explanation: 'Each SELECT tags its slice with a constant label; because the two WHERE conditions are mutually exclusive, UNION ALL safely combines them without duplicates.',
    },
    {
      id: 'uni-h1', difficulty: 'hard',
      objective: "Create a two-column summary `(label, kind)` listing: every distinct customer city as kind 'city', and every distinct product category as kind 'category'. Sort by kind then label.",
      starter: 'SELECT city AS label FROM customers;',
      hints: ["Each side needs a constant second column: `'city'` and `'category'`.", 'Use DISTINCT within each side (or rely on UNION to dedup identical full rows).', 'ORDER BY kind, label at the end.'],
      solution: "SELECT DISTINCT city AS label, 'city' AS kind FROM customers\nUNION\nSELECT DISTINCT category, 'category' FROM products\nORDER BY kind, label;",
      explanation: 'Each query attaches a constant `kind` tag; UNION merges and dedups; the final ORDER BY groups by kind then sorts labels alphabetically.',
    },
    {
      id: 'uni-h2', difficulty: 'hard',
      objective: "Union two aggregates into one report: a row per city with its customer count, plus a final total row labeled 'ALL'. Columns: `city`, `customers`.",
      starter: 'SELECT city, COUNT(*) AS customers\nFROM customers\nGROUP BY city;',
      hints: ['First query: per-city counts via GROUP BY.', "Second query: overall count with a literal label like `'~ALL'` as the city.", 'UNION ALL them; a plain `ORDER BY city` works because the tilde sorts last.'],
      solution: "SELECT city, COUNT(*) AS customers FROM customers GROUP BY city\nUNION ALL\nSELECT '~ALL', COUNT(*) FROM customers\nORDER BY city;",
      explanation: 'The first SELECT gives per-city counts; the second produces one grand-total row. Labeling it \u2018~ALL\u2019 (tilde sorts after letters) lets a simple `ORDER BY city` push the total to the bottom, satisfying the rule that a compound query\u2019s ORDER BY must reference a result column.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'uni-q1', question: 'What does UNION combine?', options: ['Columns from two tables', 'Rows from two result sets of the same shape', 'Two databases', 'Nothing'], correctIndex: 1, explanation: 'UNION stacks rows from queries that produce the same column shape.' },
      { id: 'uni-q2', question: 'Difference between UNION and UNION ALL?', options: ['No difference', 'UNION removes duplicate rows; UNION ALL keeps them', 'UNION ALL sorts; UNION does not', 'UNION is for columns'], correctIndex: 1, explanation: 'UNION deduplicates the combined result; UNION ALL keeps every row and is faster.' },
      { id: 'uni-q3', question: 'What must be true of the SELECTs in a UNION?', options: ['Same table', 'Same number of columns in the same order', 'Same WHERE clause', 'Same row count'], correctIndex: 1, explanation: 'Each SELECT must return the same number of (type-compatible) columns.' },
      { id: 'uni-q4', question: 'Where do the result column names come from?', options: ['The last query', 'The first query', 'Alphabetical', 'You must alias every query'], correctIndex: 1, explanation: 'The first SELECT determines the output column names; later ones are ignored for naming.' },
      { id: 'uni-q5', question: 'Where does a single ORDER BY go in a UNION?', options: ['After each SELECT', 'Only after the final SELECT, applying to the whole result', 'Before the first SELECT', 'It is not allowed'], correctIndex: 1, explanation: 'One ORDER BY at the end sorts the entire combined result.' },
      { id: 'uni-q6', question: 'When should you prefer UNION ALL?', options: ['Never', 'When duplicates are impossible or wanted — it avoids costly dedup', 'Only with one table', 'When sorting'], correctIndex: 1, explanation: 'UNION ALL skips the deduplication step, so it is faster when you do not need it.' },
    ],
    challenges: [
      { id: 'uni-c1', prompt: 'Return one column `name` containing all customer names followed by all product names, duplicates allowed.', solution: 'SELECT name FROM customers UNION ALL SELECT name FROM products;', hint: 'UNION ALL two single-column SELECTs.' },
      { id: 'uni-c2', prompt: 'Return a de-duplicated single column `place` of all customer cities plus the literal \'Remote\', sorted.', solution: "SELECT city AS place FROM customers UNION SELECT 'Remote' ORDER BY place;", hint: 'Plain UNION dedups; alias the first column; ORDER BY at the end.' },
    ],
  },

  summary: {
    takeaways: [
      '`UNION` stacks rows from same-shaped queries; JOIN adds columns instead.',
      '`UNION` removes duplicates; `UNION ALL` keeps them and is faster.',
      'Every SELECT must return the same number of (compatible) columns.',
      'Output column names come from the first query.',
      'A single trailing `ORDER BY` sorts the whole combined result.',
    ],
    cheatSheet: [
      { syntax: 'q1 UNION q2', meaning: 'Stack rows, remove duplicates.' },
      { syntax: 'q1 UNION ALL q2', meaning: 'Stack rows, keep duplicates (faster).' },
      { syntax: "SELECT x, 'tag' …", meaning: 'Add a constant column to label the source.' },
      { syntax: 'q1 UNION q2 ORDER BY c', meaning: 'One ORDER BY sorts the whole union.' },
    ],
    mistakes: [
      'Mismatched column counts between the SELECTs, which is an immediate error.',
      'Using plain `UNION` when duplicates are impossible — paying for needless dedup.',
      'Expecting column names from a later query; only the first query names them.',
      'Confusing UNION (rows) with JOIN (columns).',
    ],
    bestPractices: [
      'Default to `UNION ALL`; switch to `UNION` only when you must deduplicate.',
      'Alias columns in the first query to control the output names.',
      'Add a source-tag column when combining heterogeneous lists.',
      'Keep the single `ORDER BY` at the very end of the union.',
    ],
  },
};
