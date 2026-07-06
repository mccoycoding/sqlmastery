import type { Project } from '../../types/project';

/**
 * Capstone 2 — Exploratory Data Analysis.
 * A realistic sales dataset (orders across regions, categories, months). The
 * learner answers escalating business questions: KPIs, trends, rankings, share
 * of total, month-over-month change — using GROUP BY, JOINs, window functions,
 * and CTEs. All steps are read-only, validated by result set against the
 * reference solution.
 */

const SEED = `
CREATE TABLE regions (
  id INTEGER PRIMARY KEY,
  name TEXT
);
INSERT INTO regions VALUES (1,'North'),(2,'South'),(3,'East'),(4,'West');

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT,
  category TEXT,
  unit_price REAL
);
INSERT INTO products VALUES
  (1,'Laptop','Electronics',1200.0),
  (2,'Phone','Electronics',800.0),
  (3,'Desk Chair','Furniture',250.0),
  (4,'Standing Desk','Furniture',450.0),
  (5,'Notebook','Stationery',5.0),
  (6,'Pen Set','Stationery',12.0),
  (7,'Monitor','Electronics',350.0),
  (8,'Bookshelf','Furniture',180.0);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  region_id INTEGER,
  product_id INTEGER,
  quantity INTEGER,
  order_month TEXT
);
INSERT INTO orders (id, region_id, product_id, quantity, order_month) VALUES
  (1,1,1,3,'2023-01'),(2,2,2,5,'2023-01'),(3,3,3,10,'2023-01'),
  (4,1,5,100,'2023-01'),(5,4,7,4,'2023-01'),(6,2,1,2,'2023-02'),
  (7,3,4,6,'2023-02'),(8,1,2,7,'2023-02'),(9,4,6,50,'2023-02'),
  (10,2,3,8,'2023-02'),(11,1,1,5,'2023-03'),(12,3,7,9,'2023-03'),
  (13,4,2,3,'2023-03'),(14,2,4,4,'2023-03'),(15,1,8,12,'2023-03'),
  (16,3,1,2,'2023-04'),(17,4,3,15,'2023-04'),(18,1,7,6,'2023-04'),
  (19,2,2,4,'2023-04'),(20,3,5,200,'2023-04'),(21,4,1,1,'2023-05'),
  (22,1,4,8,'2023-05'),(23,2,7,5,'2023-05'),(24,3,2,6,'2023-05'),
  (25,4,8,20,'2023-05');
`.trim();

export const edaProject: Project = {
  slug: 'eda',
  title: 'Exploratory Data Analysis Project',
  subtitle: 'Answer real business questions from a sales dataset, building from KPIs to trends.',

  intro: [
    { kind: 'paragraph', text: 'You are a data analyst at a retailer. The `orders` table records five months of sales across four **regions**, eight **products**, and three **categories**. Leadership wants answers: How much revenue did we make? Which region and category lead? Is revenue growing? Which products drive the business?' },
    { kind: 'paragraph', text: 'You will work from simple KPIs up to trends and rankings, using everything from `GROUP BY` and `JOIN`s to **window functions** and **CTEs**. Every step is read-only analysis — no data is changed — so experiment freely. **Run** to see your result, **Check step** to confirm it matches the expected answer.' },
    { kind: 'callout', tone: 'info', title: 'The data model', text: 'Revenue for an order = `quantity × unit_price`. Orders link to `regions` (where) and `products` (what/how much). You will join these tables to turn raw orders into business insight.' },
    { kind: 'diagram-table', name: 'orders → joined to products & regions', columns: [{ name: 'order_month' }, { name: 'region' }, { name: 'product' }, { name: 'qty' }, { name: 'revenue' }], rows: [['2023-01', 'North', 'Laptop', 3, '3600'], ['2023-01', 'South', 'Phone', 5, '4000'], ['2023-01', 'East', 'Desk Chair', 10, '2500']], caption: 'Each order becomes a revenue line once joined to product prices.' },
  ],

  seedSql: SEED,
  tables: [
    { name: 'regions', columns: [{ name: 'id', type: 'INTEGER', note: 'key' }, { name: 'name', type: 'TEXT' }] },
    { name: 'products', columns: [{ name: 'id', type: 'INTEGER', note: 'key' }, { name: 'name', type: 'TEXT' }, { name: 'category', type: 'TEXT' }, { name: 'unit_price', type: 'REAL' }] },
    { name: 'orders', columns: [{ name: 'id', type: 'INTEGER', note: 'key' }, { name: 'region_id', type: 'INTEGER' }, { name: 'product_id', type: 'INTEGER' }, { name: 'quantity', type: 'INTEGER' }, { name: 'order_month', type: 'TEXT' }] },
  ],

  steps: [
    {
      id: 'eda1', kind: 'read',
      title: 'KPI: total revenue',
      content: [
        { kind: 'paragraph', text: 'Start with the headline number. **Total revenue** is the sum of `quantity × unit_price` across all orders. Join `orders` to `products` and compute it as a single value named `total_revenue` (rounded to 2 decimals).' },
      ],
      starter: 'SELECT ROUND(SUM(o.quantity * p.unit_price), 2) AS total_revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id;',
      solution: 'SELECT ROUND(SUM(o.quantity * p.unit_price), 2) AS total_revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id;',
      hints: ['Join orders to products on product_id.', 'Revenue per line is quantity × unit_price; SUM it.'],
      explanation: 'Joining orders to products attaches each order\u2019s unit price; summing quantity × price gives total revenue — the single most important KPI.',
    },
    {
      id: 'eda2', kind: 'read',
      title: 'Revenue by region',
      content: [
        { kind: 'paragraph', text: 'Break revenue down by **region**. Join `orders` → `products` (for price) and `orders` → `regions` (for the name), then group by region. Show `region` and `revenue` (2 dp), highest first.' },
      ],
      starter: 'SELECT r.name AS region,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nJOIN regions r  ON r.id = o.region_id\nGROUP BY r.name\nORDER BY revenue DESC;',
      solution: 'SELECT r.name AS region,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nJOIN regions r  ON r.id = o.region_id\nGROUP BY r.name\nORDER BY revenue DESC;',
      hints: ['Two joins: products for price, regions for the name.', 'GROUP BY r.name, SUM the revenue, ORDER BY revenue DESC.'],
      explanation: 'A three-table join plus GROUP BY turns raw orders into per-region revenue — the standard shape of a breakdown report.',
    },
    {
      id: 'eda3', kind: 'read',
      title: 'Revenue by category',
      content: [
        { kind: 'paragraph', text: 'Now by product **category**. Show `category`, the number of orders (`orders`), and `revenue` (2 dp), highest revenue first.' },
      ],
      starter: 'SELECT p.category,\n       COUNT(*) AS orders,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY p.category\nORDER BY revenue DESC;',
      solution: 'SELECT p.category,\n       COUNT(*) AS orders,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY p.category\nORDER BY revenue DESC;',
      hints: ['Group by p.category.', 'COUNT(*) gives order count; SUM(quantity × price) gives revenue.'],
      explanation: 'Grouping by category shows which product lines drive the business — Electronics will dominate given the high unit prices.',
    },
    {
      id: 'eda4', kind: 'read',
      title: 'Monthly revenue trend',
      content: [
        { kind: 'paragraph', text: 'Is revenue growing? Compute **revenue per month**. Group by `order_month`, show `month` and `revenue` (2 dp), ordered chronologically.' },
      ],
      starter: "SELECT o.order_month AS month,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY o.order_month\nORDER BY o.order_month;",
      solution: "SELECT o.order_month AS month,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY o.order_month\nORDER BY o.order_month;",
      hints: ['Group by order_month.', 'ORDER BY order_month so months are chronological (they sort correctly as YYYY-MM text).'],
      explanation: 'Grouping by month reveals the trend over time. Because the months are ISO-formatted text, a plain ORDER BY sorts them chronologically.',
    },
    {
      id: 'eda5', kind: 'read',
      title: 'Top products by revenue (ranking)',
      content: [
        { kind: 'paragraph', text: 'Which products earn the most? Rank products by total revenue using a **window function**. Show `product`, `revenue` (2 dp), and a `rank` column (1 = highest). Order by rank.' },
        { kind: 'callout', tone: 'tip', title: 'Aggregate then rank', text: 'Compute each product\u2019s revenue with GROUP BY, and add `RANK() OVER (ORDER BY SUM(...) DESC)`. You can use a window function alongside GROUP BY — it ranks the grouped rows.' },
      ],
      starter: 'SELECT p.name AS product,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue,\n       RANK() OVER (ORDER BY SUM(o.quantity * p.unit_price) DESC) AS rank\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY p.name\nORDER BY rank;',
      solution: 'SELECT p.name AS product,\n       ROUND(SUM(o.quantity * p.unit_price), 2) AS revenue,\n       RANK() OVER (ORDER BY SUM(o.quantity * p.unit_price) DESC) AS rank\nFROM orders o\nJOIN products p ON p.id = o.product_id\nGROUP BY p.name\nORDER BY rank;',
      hints: ['GROUP BY p.name to get per-product revenue.', 'RANK() OVER (ORDER BY SUM(quantity × price) DESC) ranks the grouped rows.', 'ORDER BY rank to list best first.'],
      explanation: 'Combining GROUP BY with a window RANK() ranks products by revenue in one query — a common analytics pattern for "top N" reporting.',
    },
    {
      id: 'eda6', kind: 'read',
      title: "Each region's share of total revenue",
      content: [
        { kind: 'paragraph', text: 'What **percentage** of total revenue does each region contribute? Use a window function to get the grand total on every row, then divide. Show `region`, `revenue` (2 dp), and `pct_of_total` (whole number), highest first.' },
        { kind: 'callout', tone: 'tip', title: 'Share-of-total pattern', text: 'After grouping by region, `SUM(revenue) OVER ()` gives the grand total on every row. Divide each region\u2019s revenue by it (× 100.0) for the percentage.' },
      ],
      starter: "WITH region_rev AS (\n  SELECT r.name AS region,\n         SUM(o.quantity * p.unit_price) AS revenue\n  FROM orders o\n  JOIN products p ON p.id = o.product_id\n  JOIN regions r  ON r.id = o.region_id\n  GROUP BY r.name\n)\nSELECT region,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(100.0 * revenue / SUM(revenue) OVER (), 0) AS pct_of_total\nFROM region_rev\nORDER BY revenue DESC;",
      solution: "WITH region_rev AS (\n  SELECT r.name AS region,\n         SUM(o.quantity * p.unit_price) AS revenue\n  FROM orders o\n  JOIN products p ON p.id = o.product_id\n  JOIN regions r  ON r.id = o.region_id\n  GROUP BY r.name\n)\nSELECT region,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(100.0 * revenue / SUM(revenue) OVER (), 0) AS pct_of_total\nFROM region_rev\nORDER BY revenue DESC;",
      hints: ['Use a CTE to compute per-region revenue first.', 'In the outer query, `SUM(revenue) OVER ()` is the grand total on every row.', 'Percentage = 100.0 × revenue / grand_total, rounded.'],
      explanation: 'A CTE computes per-region revenue; a windowed SUM OVER () supplies the grand total without collapsing rows, so each region\u2019s share is a simple division. This CTE-plus-window combination is the backbone of dashboard analytics.',
    },
    {
      id: 'eda7', kind: 'read',
      title: 'Month-over-month change',
      content: [
        { kind: 'paragraph', text: 'Finally, the trend leadership really wants: how did each month compare to the **previous** one? Using a CTE for monthly revenue and `LAG`, show `month`, `revenue` (2 dp), and `change` (this month minus last, 2 dp; NULL for the first month).' },
      ],
      starter: "WITH monthly AS (\n  SELECT o.order_month AS month,\n         SUM(o.quantity * p.unit_price) AS revenue\n  FROM orders o\n  JOIN products p ON p.id = o.product_id\n  GROUP BY o.order_month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(revenue - LAG(revenue) OVER (ORDER BY month), 2) AS change\nFROM monthly\nORDER BY month;",
      solution: "WITH monthly AS (\n  SELECT o.order_month AS month,\n         SUM(o.quantity * p.unit_price) AS revenue\n  FROM orders o\n  JOIN products p ON p.id = o.product_id\n  GROUP BY o.order_month\n)\nSELECT month,\n       ROUND(revenue, 2) AS revenue,\n       ROUND(revenue - LAG(revenue) OVER (ORDER BY month), 2) AS change\nFROM monthly\nORDER BY month;",
      hints: ['CTE first: revenue per month.', 'LAG(revenue) OVER (ORDER BY month) gives the previous month\u2019s revenue.', 'Subtract to get the change; the first month\u2019s change is NULL (nothing before it).'],
      explanation: 'The CTE gives clean monthly totals; LAG reaches back one row to the prior month, and the difference is month-over-month change — exactly what a growth dashboard reports.',
    },
  ],

  conclusion: [
    { kind: 'heading', text: 'What you built' },
    { kind: 'list', ordered: false, items: [
      'A headline KPI (total revenue) from joined tables.',
      'Breakdowns by region and category.',
      'A monthly revenue trend.',
      'A product ranking with window functions.',
      'Share-of-total percentages using CTE + window.',
      'Month-over-month change with LAG.',
    ] },
    { kind: 'paragraph', text: 'You just went from raw orders to the kind of analysis that fills a real business dashboard — KPIs, breakdowns, trends, rankings, and period-over-period change. Combined with the Data Cleaning project, you have now practiced the full arc of analytical SQL: clean the data, then extract insight from it. That is the job.' },
  ],
};
