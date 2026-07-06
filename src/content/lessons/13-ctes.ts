import type { Lesson } from '../../types/lesson';
import { SHOP_SEED, SHOP_TABLES } from './_shop';

/** Module 13 — Common Table Expressions (CTEs). Named, readable intermediate results. */
export const ctesLesson: Lesson = {
  slug: 'ctes',

  content: [
    { kind: 'paragraph', text: 'A **Common Table Expression** — a CTE — is a named, temporary result set you define at the top of a query with `WITH`, then use like a table in the query that follows. It does exactly what a derived subquery in `FROM` does, but with a name and a clear top-to-bottom structure. For any query with multiple steps, CTEs are the difference between readable and unreadable.' },

    { kind: 'heading', text: 'The basic shape' },
    { kind: 'code', sql: 'WITH shipped AS (\n  SELECT * FROM orders WHERE status = \'shipped\'\n)\nSELECT customer_id, COUNT(*) AS shipped_orders\nFROM shipped\nGROUP BY customer_id;', title: 'Define once with WITH, then query it' },
    { kind: 'paragraph', text: 'Read it top-down: "let `shipped` be the shipped orders; now count them per customer." The CTE `shipped` exists only for the duration of this single statement. The main query treats it exactly like a real table.' },
    { kind: 'callout', tone: 'tip', title: 'CTE vs derived table', text: 'Compare with the subqueries lesson: `FROM (SELECT …) AS x` buries the intermediate step inside the query. A CTE lifts it to the top with a name, so you read the *steps* in order rather than untangling nested parentheses. Same result, far clearer.' },

    { kind: 'heading', text: 'Chaining multiple CTEs' },
    { kind: 'paragraph', text: 'The real power: define several CTEs, each building on the last, separated by commas. Each is a labeled step in a pipeline.' },
    { kind: 'code', sql: 'WITH line_totals AS (\n  SELECT oi.order_id, SUM(oi.quantity * p.price) AS order_value\n  FROM order_items oi\n  JOIN products p ON p.id = oi.product_id\n  GROUP BY oi.order_id\n),\ncustomer_spend AS (\n  SELECT o.customer_id, SUM(lt.order_value) AS total_spent\n  FROM orders o\n  JOIN line_totals lt ON lt.order_id = o.id\n  GROUP BY o.customer_id\n)\nSELECT c.name, ROUND(cs.total_spent, 2) AS total_spent\nFROM customer_spend cs\nJOIN customers c ON c.id = cs.customer_id\nORDER BY total_spent DESC;', title: 'A three-step pipeline: line totals → customer spend → names' },
    { kind: 'paragraph', text: 'Each CTE has one clear job: `line_totals` computes each order\u2019s value, `customer_spend` rolls those up per customer, and the final query attaches names. Written as nested subqueries this would be a tangle; as a chain of CTEs it reads like a recipe.' },

    { kind: 'heading', text: 'Why CTEs improve queries' },
    { kind: 'list', ordered: false, items: [
      '**Readability** — named steps in order beat deeply nested subqueries.',
      '**Reuse** — reference the same CTE multiple times in one query without repeating its SQL.',
      '**Debuggability** — you can `SELECT * FROM cte_name` to inspect any step while building.',
      '**Structure** — complex logic becomes a visible pipeline instead of one dense block.',
    ] },

    { kind: 'heading', text: 'CTEs vs subqueries vs temp tables' },
    { kind: 'list', ordered: false, items: [
      '**Subquery / derived table** — inline, unnamed, scoped to where it appears. Fine for one small step.',
      '**CTE** — named, defined at the top, scoped to the single statement. Best for multi-step logic in one query.',
      '**Temporary table** (next lesson) — a real table that persists across *multiple* statements in a session. Use when several separate queries need the same intermediate.',
    ] },

    { kind: 'heading', text: 'Recursive CTEs (a taste)' },
    { kind: 'paragraph', text: 'CTEs can reference *themselves* to walk hierarchies or generate sequences — a **recursive CTE**. A recursive CTE has a base case, then a recursive part unioned to it. Here it simply generates numbers 1\u20135:' },
    { kind: 'code', sql: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1                    -- base case\n  UNION ALL\n  SELECT n + 1 FROM nums      -- recursive step\n  WHERE n < 5                 -- stop condition\n)\nSELECT n FROM nums;', title: 'A recursive CTE generating 1..5' },
    { kind: 'callout', tone: 'info', title: 'When recursion matters', text: 'Recursive CTEs shine for tree/graph data: org charts (employee → manager → their manager), category trees, or bill-of-materials. The base case seeds the walk; the recursive part follows the links until the stop condition. It is advanced, but knowing it exists means you will recognize the problem when you meet it.' },
    { kind: 'callout', tone: 'warning', title: 'Always include a stop condition', text: 'A recursive CTE without a terminating condition (like `WHERE n < 5`) runs forever. Every recursive CTE needs a base case *and* a condition that eventually stops the recursion.' },

    { kind: 'heading', text: 'Performance notes' },
    { kind: 'paragraph', text: 'A CTE is primarily an *organizational* tool. In many databases it performs like the equivalent subquery. Historically some engines (older PostgreSQL) treated CTEs as an "optimization fence" that could be slower; modern versions usually inline them. Practically: reach for CTEs for clarity first, and only restructure if profiling shows a specific problem.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Breaking a gnarly analytical query into named, testable steps.',
      'Computing an intermediate aggregate, then joining or filtering against it.',
      'Reusing the same derived set several times without repetition.',
      'Walking hierarchies (org charts, threaded comments, category trees) with recursion.',
    ] },
  ],

  playground: {
    schemaId: 'shop',
    seedSql: SHOP_SEED,
    tables: SHOP_TABLES,
    starterQuery: `-- Total spend per customer, as a readable pipeline
WITH line_totals AS (
  SELECT oi.order_id, SUM(oi.quantity * p.price) AS order_value
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  GROUP BY oi.order_id
)
SELECT c.name, ROUND(SUM(lt.order_value), 2) AS total_spent
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN line_totals lt ON lt.order_id = o.id
GROUP BY c.name
ORDER BY total_spent DESC;`,
    solution: `WITH order_value AS (
  SELECT oi.order_id, SUM(oi.quantity * p.price) AS value
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  GROUP BY oi.order_id
),
ranked AS (
  SELECT o.customer_id, o.id AS order_id, ov.value,
         ROW_NUMBER() OVER (PARTITION BY o.customer_id ORDER BY ov.value DESC) AS rn
  FROM orders o
  JOIN order_value ov ON ov.order_id = o.id
)
SELECT c.name, r.order_id, ROUND(r.value, 2) AS biggest_order
FROM ranked r
JOIN customers c ON c.id = r.customer_id
WHERE r.rn = 1
ORDER BY biggest_order DESC;`,
  },

  exercises: [
    {
      id: 'cte-e1', difficulty: 'easy',
      objective: "Using a CTE named `shipped`, select shipped orders, then count how many there are in total. Return one column `shipped_count`.",
      starter: 'WITH shipped AS (\n  SELECT * FROM orders WHERE status = \'shipped\'\n)\nSELECT ...\nFROM shipped;',
      hints: ['The CTE holds the shipped orders.', 'COUNT(*) over the CTE gives the total.'],
      solution: "WITH shipped AS (\n  SELECT * FROM orders WHERE status = 'shipped'\n)\nSELECT COUNT(*) AS shipped_count\nFROM shipped;",
      explanation: 'The CTE isolates shipped orders; the main query counts the rows of that named set.',
    },
    {
      id: 'cte-e2', difficulty: 'easy',
      objective: "Define a CTE `expensive` of products priced over 40, then list their `name` and `price`, highest first.",
      starter: 'WITH expensive AS (\n  SELECT * FROM products WHERE price > 40\n)\nSELECT ...;',
      hints: ['Select name and price from the CTE.', 'ORDER BY price DESC.'],
      solution: 'WITH expensive AS (\n  SELECT * FROM products WHERE price > 40\n)\nSELECT name, price\nFROM expensive\nORDER BY price DESC;',
      explanation: 'The CTE filters to pricier products; the main query reads name and price from it in descending order.',
    },
    {
      id: 'cte-m1', difficulty: 'medium',
      objective: "With a CTE `order_value` giving each order\u2019s total (sum of quantity × price), return the `order_id` and `value` of orders worth more than 100, biggest first.",
      starter: 'WITH order_value AS (\n  SELECT oi.order_id, SUM(oi.quantity * p.price) AS value\n  FROM order_items oi\n  JOIN products p ON p.id = oi.product_id\n  GROUP BY oi.order_id\n)\nSELECT ...;',
      hints: ['The CTE already computes per-order value.', 'Filter the CTE with WHERE value > 100.', 'ORDER BY value DESC.'],
      solution: 'WITH order_value AS (\n  SELECT oi.order_id, SUM(oi.quantity * p.price) AS value\n  FROM order_items oi\n  JOIN products p ON p.id = oi.product_id\n  GROUP BY oi.order_id\n)\nSELECT order_id, ROUND(value, 2) AS value\nFROM order_value\nWHERE value > 100\nORDER BY value DESC;',
      explanation: 'The CTE encapsulates the per-order total; the outer query simply filters and sorts that named result.',
    },
    {
      id: 'cte-m2', difficulty: 'medium',
      objective: "Using two chained CTEs, compute each customer\u2019s number of orders (`order_counts`), then return only customers with 2 or more orders. Show `name` and `orders`.",
      starter: 'WITH order_counts AS (\n  SELECT customer_id, COUNT(*) AS orders\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT ...;',
      hints: ['First CTE counts orders per customer_id.', 'Join to customers for the name in the final query.', 'Filter `WHERE orders >= 2`.'],
      solution: 'WITH order_counts AS (\n  SELECT customer_id, COUNT(*) AS orders\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT c.name, oc.orders\nFROM order_counts oc\nJOIN customers c ON c.id = oc.customer_id\nWHERE oc.orders >= 2\nORDER BY oc.orders DESC;',
      explanation: 'The CTE produces per-customer counts; the main query joins names and keeps only customers meeting the threshold.',
    },
    {
      id: 'cte-h1', difficulty: 'hard',
      objective: "Find each customer\u2019s single most expensive order. Use a CTE to compute order values, another (or a window) to rank them per customer, and return `name`, `order_id`, `value` for the top order each.",
      starter: 'WITH order_value AS (\n  SELECT oi.order_id, SUM(oi.quantity * p.price) AS value\n  FROM order_items oi JOIN products p ON p.id = oi.product_id\n  GROUP BY oi.order_id\n)\nSELECT ...;',
      hints: ['Join orders to order_value to attach customer_id.', 'Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY value DESC).', 'Keep rn = 1 in the outer query and join customers for the name.'],
      solution: 'WITH order_value AS (\n  SELECT oi.order_id, SUM(oi.quantity * p.price) AS value\n  FROM order_items oi JOIN products p ON p.id = oi.product_id\n  GROUP BY oi.order_id\n),\nranked AS (\n  SELECT o.customer_id, o.id AS order_id, ov.value,\n         ROW_NUMBER() OVER (PARTITION BY o.customer_id ORDER BY ov.value DESC) AS rn\n  FROM orders o JOIN order_value ov ON ov.order_id = o.id\n)\nSELECT c.name, r.order_id, ROUND(r.value, 2) AS value\nFROM ranked r JOIN customers c ON c.id = r.customer_id\nWHERE r.rn = 1\nORDER BY value DESC;',
      explanation: 'The first CTE values each order; the second ranks a customer\u2019s orders by value; the final query keeps the top-ranked order per customer and attaches the name — a clean pipeline combining CTEs and a window function.',
    },
    {
      id: 'cte-h2', difficulty: 'hard',
      objective: 'Using a recursive CTE, generate a table of the numbers 1 through 10 in a column `n`.',
      starter: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  ...\n)\nSELECT n FROM nums;',
      hints: ['Base case: SELECT 1.', 'Recursive step: SELECT n + 1 FROM nums WHERE n < 10.', 'UNION ALL joins the base and recursive parts.'],
      solution: 'WITH RECURSIVE nums(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM nums WHERE n < 10\n)\nSELECT n FROM nums;',
      explanation: 'The base case seeds 1; the recursive part repeatedly adds 1 until n reaches 10, where the stop condition halts the recursion.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'cte-q1', question: 'What keyword introduces a CTE?', options: ['`USING`', '`WITH`', '`AS TABLE`', '`DECLARE`'], correctIndex: 1, explanation: 'A CTE is defined with WITH name AS ( … ) before the main query.' },
      { id: 'cte-q2', question: 'How long does a (non-temp) CTE exist?', options: ['Forever', 'For the duration of the single statement', 'Until the session ends', 'Until dropped'], correctIndex: 1, explanation: 'A CTE is scoped to the single statement it prefixes; it vanishes afterward.' },
      { id: 'cte-q3', question: 'How do you define multiple CTEs in one query?', options: ['Multiple WITH keywords', 'Separate them with commas after one WITH', 'You cannot', 'Nest them'], correctIndex: 1, explanation: 'One WITH, then comma-separated CTE definitions, each able to reference earlier ones.' },
      { id: 'cte-q4', question: 'A key advantage of CTEs over nested subqueries is…', options: ['They are always faster', 'Readability: named steps in order', 'They change the data', 'They avoid joins'], correctIndex: 1, explanation: 'CTEs lift intermediate steps to the top with names, making multi-step logic readable.' },
      { id: 'cte-q5', question: 'What must every recursive CTE include?', options: ['A JOIN', 'A base case and a stop condition', 'An index', 'A temp table'], correctIndex: 1, explanation: 'Without a base case and a terminating condition, recursion never stops.' },
      { id: 'cte-q6', question: 'When is a temp table better than a CTE?', options: ['Never', 'When multiple separate statements need the same intermediate result', 'For a single query', 'For sorting'], correctIndex: 1, explanation: 'A CTE lives for one statement; a temp table persists across many statements in a session.' },
    ],
    challenges: [
      { id: 'cte-c1', prompt: "Using a CTE `paid` of orders with status 'shipped', return each such order\u2019s `id` and `customer_id`.", solution: "WITH paid AS (SELECT * FROM orders WHERE status = 'shipped') SELECT id, customer_id FROM paid ORDER BY id;", hint: 'Define the CTE, then select id and customer_id from it.' },
      { id: 'cte-c2', prompt: 'With a CTE computing per-order value (quantity × price summed), return `order_id` and `value` (2 dp) for all orders, cheapest first.', solution: 'WITH ov AS (SELECT oi.order_id, SUM(oi.quantity * p.price) AS value FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY oi.order_id) SELECT order_id, ROUND(value,2) AS value FROM ov ORDER BY value ASC;', hint: 'The CTE joins order_items to products and sums; the outer query orders ascending.' },
    ],
  },

  summary: {
    takeaways: [
      'A CTE (`WITH name AS (…)`) is a named, temporary result used like a table in the following query.',
      'It does what a derived subquery does, but reads top-to-bottom with a name.',
      'Chain multiple CTEs (comma-separated) to build a readable multi-step pipeline.',
      'Recursive CTEs walk hierarchies/sequences with a base case + stop condition.',
      'CTEs are scoped to one statement; temp tables persist across many.',
    ],
    cheatSheet: [
      { syntax: 'WITH c AS (SELECT …) SELECT … FROM c', meaning: 'Define and use a CTE.' },
      { syntax: 'WITH a AS (…), b AS (…) …', meaning: 'Chain multiple CTEs.' },
      { syntax: 'WITH RECURSIVE r(n) AS (base UNION ALL step)', meaning: 'Recursive CTE.' },
      { syntax: 'SELECT * FROM cte_name', meaning: 'Inspect a step while debugging.' },
    ],
    mistakes: [
      'Omitting the stop condition in a recursive CTE, causing infinite recursion.',
      'Expecting a CTE to persist beyond its single statement (it does not).',
      'Over-nesting subqueries when a chain of CTEs would be far clearer.',
      'Forgetting that each CTE in a chain can only reference ones defined before it.',
    ],
    bestPractices: [
      'Name CTEs after the concept they represent (`order_value`, `customer_spend`).',
      'Break complex analytics into a chain of small, single-purpose CTEs.',
      'Use `SELECT * FROM cte` to verify each step as you build.',
      'Prefer CTEs for clarity; switch to temp tables when multiple statements share an intermediate.',
    ],
  },
};
