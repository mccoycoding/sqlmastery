import type { Lesson } from '../../types/lesson';
import { SHOP_SEED, SHOP_TABLES } from './_shop';

/** Module 7 — JOINs. The core relational operation, on an e-commerce schema. */
export const joinsLesson: Lesson = {
  slug: 'joins',

  content: [
    { kind: 'paragraph', text: 'Real databases split data across **multiple related tables** instead of cramming everything into one. Customers live in a `customers` table, their orders in an `orders` table, linked by a shared id. A **JOIN** stitches these tables back together so you can ask questions that span them: "which customer placed each order?" This is the single most important skill in relational SQL.' },

    { kind: 'heading', text: 'Why data is split up' },
    { kind: 'paragraph', text: 'Storing a customer\u2019s name on every one of their orders would repeat it endlessly and invite inconsistencies. Instead we store each customer **once** and reference them by id. This is called *normalization*. The link between tables is a **foreign key** — here, `orders.customer_id` points at `customers.id`.' },
    { kind: 'diagram-table', name: 'customers', columns: [{ name: 'id', isKey: true }, { name: 'name' }, { name: 'city' }], rows: [[1, 'Ada', 'London'], [2, 'Bao', 'Singapore']], caption: 'Each customer stored once, identified by id.' },
    { kind: 'diagram-table', name: 'orders', columns: [{ name: 'id', isKey: true }, { name: 'customer_id', isForeign: true }, { name: 'status' }], rows: [[1, 1, 'shipped'], [2, 1, 'shipped'], [3, 2, 'shipped']], highlightColumn: 'customer_id', caption: 'orders.customer_id is a foreign key pointing back to customers.id.' },

    { kind: 'heading', text: 'INNER JOIN: only matching rows' },
    { kind: 'paragraph', text: 'The most common join. It returns rows where the link exists on **both** sides — every order paired with its customer. Orders with no matching customer, and customers with no orders, are dropped.' },
    { kind: 'code', sql: 'SELECT o.id AS order_id,\n       c.name AS customer,\n       o.status\nFROM orders AS o\nINNER JOIN customers AS c\n       ON o.customer_id = c.id;', title: 'Pair each order with its customer' },
    { kind: 'paragraph', text: 'The `ON` clause states the matching condition — how the two tables line up. Read it as: "join orders to customers where the order\u2019s customer_id equals the customer\u2019s id." Table aliases (`o`, `c`) keep column references short and unambiguous.' },
    { kind: 'diagram-join', joinType: 'inner', leftLabel: 'orders', rightLabel: 'customers', caption: 'INNER JOIN keeps only the overlap — rows that match on both sides.' },
    { kind: 'callout', tone: 'warning', title: 'Watch for dropped rows', text: 'In our data, order #7 references customer_id 99, who does not exist, and Erin (customer 5) has no orders. An `INNER JOIN` silently omits both. That is often correct — but if you expected order #7 to appear, the inner join is why it vanished.' },

    { kind: 'heading', text: 'LEFT JOIN: keep all left rows' },
    { kind: 'paragraph', text: 'A `LEFT JOIN` keeps **every row from the left table**, whether or not it has a match on the right. Where there is no match, the right-side columns come back as `NULL`. This is how you find "customers, including those with no orders."' },
    { kind: 'code', sql: 'SELECT c.name AS customer,\n       o.id AS order_id\nFROM customers AS c\nLEFT JOIN orders AS o\n       ON o.customer_id = c.id\nORDER BY c.name;', title: 'All customers, matched or not' },
    { kind: 'diagram-join', joinType: 'left', leftLabel: 'customers', rightLabel: 'orders', caption: 'LEFT JOIN keeps all of the left table; unmatched right columns become NULL.' },
    { kind: 'paragraph', text: 'Erin appears with `order_id = NULL` — she has no orders, but the LEFT JOIN keeps her. Pair this with `WHERE o.id IS NULL` to find exactly the unmatched rows:' },
    { kind: 'code', sql: '-- Customers who have never ordered\nSELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.id IS NULL;', title: 'The "anti-join" pattern' },
    { kind: 'callout', tone: 'tip', title: 'A hugely useful pattern', text: '`LEFT JOIN … WHERE right.key IS NULL` finds rows in one table with **no** counterpart in another: customers with no orders, products never sold, users with no activity. Keep this in your toolkit.' },

    { kind: 'heading', text: 'RIGHT and FULL joins' },
    { kind: 'paragraph', text: 'A `RIGHT JOIN` is the mirror image — it keeps all rows from the **right** table. A `FULL OUTER JOIN` keeps **everything from both**, matching where possible and filling `NULL` elsewhere.' },
    { kind: 'diagram-join', joinType: 'right', leftLabel: 'orders', rightLabel: 'customers', caption: 'RIGHT JOIN keeps all of the right table.' },
    { kind: 'diagram-join', joinType: 'full', leftLabel: 'customers', rightLabel: 'orders', caption: 'FULL OUTER JOIN keeps every row from both sides.' },
    { kind: 'callout', tone: 'info', title: 'Dialect note', text: 'SQLite (our in-browser engine) supports `LEFT JOIN` and, in recent versions, `RIGHT`/`FULL`. In practice most people never write `RIGHT JOIN` — you can always rewrite it as a `LEFT JOIN` by swapping the table order, which reads more naturally. MySQL supports LEFT/RIGHT but historically not FULL (you emulate it with a UNION of two joins).' },

    { kind: 'heading', text: 'Joining more than two tables' },
    { kind: 'paragraph', text: 'Chain joins to span several tables. To get "which products were in each order," go orders → order_items → products:' },
    { kind: 'code', sql: 'SELECT o.id AS order_id,\n       p.name AS product,\n       oi.quantity\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nJOIN products AS p    ON p.id = oi.product_id\nORDER BY o.id;', title: 'A three-table join through a link table' },
    { kind: 'paragraph', text: 'The `order_items` table sits in the middle, connecting orders to products (a many-to-many relationship). Each `JOIN … ON …` adds one more table to the picture.' },

    { kind: 'heading', text: 'Joins + aggregation' },
    { kind: 'paragraph', text: 'Joins and `GROUP BY` combine constantly. "Total spend per customer" means join the tables, then aggregate:' },
    { kind: 'code', sql: 'SELECT c.name AS customer,\n       COUNT(DISTINCT o.id) AS orders,\n       ROUND(SUM(oi.quantity * p.price), 2) AS total_spent\nFROM customers AS c\nJOIN orders AS o        ON o.customer_id = c.id\nJOIN order_items AS oi  ON oi.order_id = o.id\nJOIN products AS p      ON p.id = oi.product_id\nGROUP BY c.name\nORDER BY total_spent DESC;', title: 'Spend per customer across four tables' },

    { kind: 'heading', text: 'Common mistakes & performance' },
    { kind: 'list', ordered: false, items: [
      '**Forgetting the `ON` condition** produces a *cross join* — every row paired with every other, exploding the result size. Always specify how tables match.',
      '**Ambiguous columns**: when both tables have an `id`, you must qualify it (`c.id`, not `id`). Aliases make this painless.',
      '**Wrong join type**: using `INNER` when you needed `LEFT` silently drops the very rows you were looking for.',
      '**Performance**: joins are fastest when the `ON` columns are indexed (foreign keys usually are). Joining on unindexed columns over large tables is slow.',
    ] },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Enriching records: attach customer details to each transaction.',
      'Reporting across entities: revenue by product category, orders by region.',
      'Finding gaps with anti-joins: users who never completed onboarding.',
      'Building the wide, denormalized tables that dashboards and ML pipelines consume.',
    ] },
  ],

  playground: {
    schemaId: 'shop',
    seedSql: SHOP_SEED,
    tables: SHOP_TABLES,
    starterQuery: `-- Each order with its customer's name
SELECT o.id AS order_id,
       c.name AS customer,
       o.status
FROM orders AS o
INNER JOIN customers AS c ON o.customer_id = c.id
ORDER BY o.id;`,
    solution: `SELECT c.name AS customer,
       COUNT(DISTINCT o.id) AS orders,
       ROUND(SUM(oi.quantity * p.price), 2) AS total_spent
FROM customers AS c
LEFT JOIN orders AS o       ON o.customer_id = c.id
LEFT JOIN order_items AS oi ON oi.order_id = o.id
LEFT JOIN products AS p     ON p.id = oi.product_id
GROUP BY c.name
ORDER BY total_spent DESC;`,
  },

  exercises: [
    {
      id: 'join-e1', difficulty: 'easy',
      objective: 'Pair each order with its customer\u2019s `name`. Show `order_id` (from orders.id) and `customer`.',
      starter: 'SELECT o.id AS order_id\nFROM orders AS o;',
      hints: ['INNER JOIN to customers on the foreign key.', 'The match is `o.customer_id = c.id`.'],
      solution: 'SELECT o.id AS order_id, c.name AS customer\nFROM orders AS o\nINNER JOIN customers AS c ON o.customer_id = c.id;',
      explanation: 'The INNER JOIN matches each order to its customer via customer_id = id, so order #7 (customer 99, nonexistent) is excluded.',
    },
    {
      id: 'join-e2', difficulty: 'easy',
      objective: 'List **all** customers and their order ids, including customers with no orders. Show `name` and `order_id`.',
      starter: 'SELECT c.name, o.id AS order_id\nFROM customers AS c;',
      hints: ['To keep customers with no orders, use LEFT JOIN.', 'Join orders onto customers: `LEFT JOIN orders o ON o.customer_id = c.id`.'],
      solution: 'SELECT c.name, o.id AS order_id\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nORDER BY c.name;',
      explanation: 'LEFT JOIN preserves every customer; Erin appears with a NULL order_id because she has none.',
    },
    {
      id: 'join-m1', difficulty: 'medium',
      objective: 'Find customers who have **never placed an order**. Show just their `name`.',
      starter: 'SELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id;',
      hints: ['LEFT JOIN keeps unmatched customers with NULL order columns.', 'Filter to only those: `WHERE o.id IS NULL`.'],
      solution: 'SELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.id IS NULL;',
      explanation: 'The anti-join pattern: LEFT JOIN then keep rows where the right side is NULL, isolating customers with no matching orders.',
    },
    {
      id: 'join-m2', difficulty: 'medium',
      objective: 'Show each order\u2019s id, the product name, and quantity, for shipped orders only. Join orders → order_items → products.',
      starter: 'SELECT o.id AS order_id\nFROM orders AS o;',
      hints: ['Two joins: order_items on order_id, then products on product_id.', "Filter shipped orders with `WHERE o.status = 'shipped'`."],
      solution: "SELECT o.id AS order_id, p.name AS product, oi.quantity\nFROM orders AS o\nJOIN order_items AS oi ON oi.order_id = o.id\nJOIN products AS p    ON p.id = oi.product_id\nWHERE o.status = 'shipped'\nORDER BY o.id;",
      explanation: 'Chaining through order_items connects orders to products; the WHERE keeps only shipped orders.',
    },
    {
      id: 'join-h1', difficulty: 'hard',
      objective: 'Compute **revenue per product category**. Show `category` and `revenue` (= sum of quantity × price), highest first.',
      starter: 'SELECT p.category\nFROM products AS p;',
      hints: ['Join order_items to products on product_id.', 'Revenue per line = `oi.quantity * p.price`; SUM it.', 'GROUP BY p.category, then ORDER BY revenue DESC.'],
      solution: 'SELECT p.category,\n       ROUND(SUM(oi.quantity * p.price), 2) AS revenue\nFROM order_items AS oi\nJOIN products AS p ON p.id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC;',
      explanation: 'Joining order_items to products gives each sold line its price; multiplying by quantity and summing per category yields category revenue.',
    },
    {
      id: 'join-h2', difficulty: 'hard',
      objective: 'For every customer, show total amount spent (`total_spent`), counting customers with no orders as 0. Show `name` and `total_spent`, highest first.',
      starter: 'SELECT c.name\nFROM customers AS c;',
      hints: ['LEFT JOIN through orders → order_items → products so no-order customers survive.', 'Use `COALESCE(SUM(oi.quantity * p.price), 0)` so NULL becomes 0.', 'GROUP BY the customer, ORDER BY total_spent DESC.'],
      solution: 'SELECT c.name,\n       COALESCE(ROUND(SUM(oi.quantity * p.price), 2), 0) AS total_spent\nFROM customers AS c\nLEFT JOIN orders AS o       ON o.customer_id = c.id\nLEFT JOIN order_items AS oi ON oi.order_id = o.id\nLEFT JOIN products AS p     ON p.id = oi.product_id\nGROUP BY c.name\nORDER BY total_spent DESC;',
      explanation: 'LEFT JOINs preserve customers with no orders; COALESCE turns their NULL sum into 0 so they still appear with a real number.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'join-q1', question: 'What does an INNER JOIN return?', options: ['All rows from both tables', 'Only rows that match on both sides', 'Only left-table rows', 'Rows with no match'], correctIndex: 1, explanation: 'INNER JOIN keeps only rows where the ON condition matches in both tables.' },
      { id: 'join-q2', question: 'What appears for unmatched right-side columns in a LEFT JOIN?', options: ['0', 'Empty string', 'NULL', 'The row is dropped'], correctIndex: 2, explanation: 'LEFT JOIN keeps every left row; where the right has no match, its columns are NULL.' },
      { id: 'join-q3', question: 'Which pattern finds rows in A with no match in B?', options: ['INNER JOIN', 'LEFT JOIN B … WHERE B.key IS NULL', 'FULL JOIN', 'CROSS JOIN'], correctIndex: 1, explanation: 'The anti-join: LEFT JOIN then filter where the right key is NULL isolates unmatched left rows.' },
      { id: 'join-q4', question: 'What does the `ON` clause specify?', options: ['Which columns to display', 'How the two tables match', 'The sort order', 'A row filter'], correctIndex: 1, explanation: 'ON states the join condition — the relationship that links rows across the two tables.' },
      { id: 'join-q5', question: 'What happens if you join two tables with no ON condition?', options: ['A syntax error', 'A cross join: every row paired with every other', 'It returns nothing', 'Only matching rows'], correctIndex: 1, explanation: 'Without ON, you get a cross (Cartesian) join, multiplying the row counts — usually a mistake.' },
      { id: 'join-q6', question: 'Why qualify columns with table aliases (e.g. c.id)?', options: ['It runs faster', 'To resolve ambiguity when both tables share a column name', 'It is required by all databases', 'For sorting'], correctIndex: 1, explanation: 'When both tables have an `id`, an unqualified `id` is ambiguous; the alias says which table you mean.' },
    ],
    challenges: [
      { id: 'join-c1', prompt: 'List each order id with the ordering customer\u2019s name (inner join). Columns: `order_id`, `customer`.', solution: 'SELECT o.id AS order_id, c.name AS customer FROM orders o JOIN customers c ON o.customer_id = c.id ORDER BY o.id;', hint: 'INNER JOIN orders to customers on customer_id = id.' },
      { id: 'join-c2', prompt: 'Show every customer name and how many orders they have (0 if none). Columns: `name`, `orders`. Highest first.', solution: 'SELECT c.name, COUNT(o.id) AS orders FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name ORDER BY orders DESC;', hint: 'LEFT JOIN so no-order customers survive; COUNT(o.id) counts only real orders (0 for NULL).' },
    ],
  },

  summary: {
    takeaways: [
      'JOINs combine related tables on a matching condition (`ON`).',
      '`INNER JOIN` keeps only matches; `LEFT JOIN` keeps all left rows (NULLs for no match).',
      '`RIGHT`/`FULL` mirror LEFT / keep both sides; often rewritten as LEFT joins.',
      'The `LEFT JOIN … WHERE right IS NULL` anti-join finds unmatched rows.',
      'Chain joins to span 3+ tables; combine with `GROUP BY` for cross-table metrics.',
    ],
    cheatSheet: [
      { syntax: 'A JOIN B ON A.k = B.k', meaning: 'INNER join: matching rows from both.' },
      { syntax: 'A LEFT JOIN B ON …', meaning: 'All rows of A; NULLs where B has no match.' },
      { syntax: 'A RIGHT JOIN B ON …', meaning: 'All rows of B (mirror of LEFT).' },
      { syntax: 'A FULL OUTER JOIN B ON …', meaning: 'All rows from both sides.' },
      { syntax: 'LEFT JOIN B … WHERE B.k IS NULL', meaning: 'Anti-join: rows in A with no B match.' },
      { syntax: 'A JOIN B … JOIN C …', meaning: 'Chain to span multiple tables.' },
    ],
    mistakes: [
      'Omitting `ON`, producing an accidental cross join that explodes the result.',
      'Using `INNER` when you meant `LEFT`, silently dropping the rows you wanted.',
      'Leaving column references ambiguous when both tables share a name.',
      'Forgetting that aggregates over LEFT-joined NULLs may need `COALESCE` to show 0.',
    ],
    bestPractices: [
      'Alias every table (`c`, `o`, `p`) and qualify all columns for clarity.',
      'Choose the join type deliberately based on which side must be preserved.',
      'Join on indexed keys (usually foreign keys) for performance on big tables.',
      'Use the anti-join pattern to audit for missing relationships.',
    ],
  },
};
