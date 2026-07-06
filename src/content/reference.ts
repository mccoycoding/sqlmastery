/**
 * SQL command reference, grouped by category. Powers the Reference page and the
 * downloadable cheat sheet. Each command has a syntax pattern, a one-line
 * description, and an example. Data-only so the page is a pure renderer.
 */
export interface ReferenceCommand {
  name: string;
  syntax: string;
  description: string;
  example: string;
}

export interface ReferenceCategory {
  category: string;
  blurb: string;
  commands: ReferenceCommand[];
}

export const REFERENCE: ReferenceCategory[] = [
  {
    category: 'Querying data',
    blurb: 'Reading rows from tables.',
    commands: [
      { name: 'SELECT', syntax: 'SELECT col1, col2 FROM table', description: 'Return specific columns from a table.', example: 'SELECT name, rating FROM films;' },
      { name: 'SELECT *', syntax: 'SELECT * FROM table', description: 'Return all columns.', example: 'SELECT * FROM films;' },
      { name: 'DISTINCT', syntax: 'SELECT DISTINCT col FROM table', description: 'Return only unique values of a column.', example: 'SELECT DISTINCT genre FROM films;' },
      { name: 'WHERE', syntax: 'SELECT ... WHERE condition', description: 'Filter rows by a condition.', example: "SELECT * FROM films WHERE rating > 8;" },
      { name: 'ORDER BY', syntax: 'SELECT ... ORDER BY col [ASC|DESC]', description: 'Sort the result rows.', example: 'SELECT * FROM films ORDER BY rating DESC;' },
      { name: 'LIMIT / OFFSET', syntax: 'SELECT ... LIMIT n OFFSET m', description: 'Return at most n rows, skipping the first m.', example: 'SELECT * FROM films ORDER BY rating DESC LIMIT 5;' },
    ],
  },
  {
    category: 'Filtering',
    blurb: 'Conditions used in WHERE and HAVING.',
    commands: [
      { name: 'Comparison', syntax: 'col = / <> / < / > / <= / >= value', description: 'Compare a column to a value.', example: "WHERE year >= 2015" },
      { name: 'AND / OR / NOT', syntax: 'cond1 AND cond2 OR NOT cond3', description: 'Combine conditions (AND binds tighter than OR).', example: "WHERE genre = 'Sci-Fi' AND rating > 8" },
      { name: 'BETWEEN', syntax: 'col BETWEEN low AND high', description: 'Inclusive range test.', example: 'WHERE year BETWEEN 2014 AND 2016' },
      { name: 'IN', syntax: 'col IN (v1, v2, ...)', description: 'Match any value in a list.', example: "WHERE genre IN ('Comedy', 'Drama')" },
      { name: 'LIKE', syntax: "col LIKE 'pattern'", description: 'Pattern match: % = any chars, _ = one char.', example: "WHERE title LIKE 'The %'" },
      { name: 'IS NULL', syntax: 'col IS [NOT] NULL', description: 'Test for missing values.', example: 'WHERE box_office IS NULL' },
    ],
  },
  {
    category: 'Aggregation',
    blurb: 'Summarizing groups of rows.',
    commands: [
      { name: 'COUNT', syntax: 'COUNT(*) / COUNT(col) / COUNT(DISTINCT col)', description: 'Count rows, non-NULL values, or unique values.', example: 'SELECT COUNT(*) FROM films;' },
      { name: 'SUM / AVG', syntax: 'SUM(col) / AVG(col)', description: 'Total or average of a numeric column.', example: 'SELECT AVG(rating) FROM films;' },
      { name: 'MIN / MAX', syntax: 'MIN(col) / MAX(col)', description: 'Smallest or largest value.', example: 'SELECT MAX(rating) FROM films;' },
      { name: 'GROUP BY', syntax: 'SELECT col, AGG(...) FROM t GROUP BY col', description: 'Collapse rows into one summary row per group.', example: 'SELECT genre, COUNT(*) FROM films GROUP BY genre;' },
      { name: 'HAVING', syntax: 'GROUP BY col HAVING agg_condition', description: 'Filter groups by an aggregate value.', example: 'GROUP BY genre HAVING COUNT(*) > 3' },
    ],
  },
  {
    category: 'Joins & set operations',
    blurb: 'Combining rows across tables and result sets.',
    commands: [
      { name: 'INNER JOIN', syntax: 'A JOIN B ON A.k = B.k', description: 'Keep rows matching in both tables.', example: 'FROM orders o JOIN customers c ON o.cust_id = c.id' },
      { name: 'LEFT JOIN', syntax: 'A LEFT JOIN B ON A.k = B.k', description: 'Keep all left rows; NULLs where B has no match.', example: 'FROM customers c LEFT JOIN orders o ON o.cust_id = c.id' },
      { name: 'RIGHT / FULL JOIN', syntax: 'A RIGHT|FULL OUTER JOIN B ON ...', description: 'Keep all right rows / all rows from both.', example: 'A FULL OUTER JOIN B ON A.k = B.k' },
      { name: 'UNION', syntax: 'query1 UNION [ALL] query2', description: 'Stack same-shaped results (ALL keeps duplicates).', example: 'SELECT city FROM a UNION SELECT city FROM b' },
    ],
  },
  {
    category: 'Text & conditional',
    blurb: 'Transforming values in queries.',
    commands: [
      { name: 'UPPER / LOWER', syntax: 'UPPER(s) / LOWER(s)', description: 'Change text case.', example: 'SELECT LOWER(email) FROM users;' },
      { name: 'TRIM', syntax: 'TRIM(s)', description: 'Remove surrounding whitespace.', example: 'SELECT TRIM(name) FROM users;' },
      { name: 'Concatenate', syntax: "a || b  (MySQL: CONCAT(a, b))", description: 'Join strings together.', example: "first || ' ' || last" },
      { name: 'SUBSTR', syntax: 'SUBSTR(s, start, len)', description: 'Extract part of a string (1-based).', example: 'SUBSTR(phone, 1, 3)' },
      { name: 'REPLACE', syntax: 'REPLACE(s, find, with)', description: 'Replace all occurrences of a substring.', example: "REPLACE(date, '/', '-')" },
      { name: 'CASE', syntax: 'CASE WHEN cond THEN a ELSE b END', description: 'Conditional value (if/then/else).', example: "CASE WHEN r > 8 THEN 'good' ELSE 'ok' END" },
      { name: 'COALESCE', syntax: 'COALESCE(a, b, ...)', description: 'First non-NULL value; supply a default.', example: "COALESCE(phone, 'n/a')" },
    ],
  },
  {
    category: 'Window functions',
    blurb: 'Compute across related rows without collapsing them.',
    commands: [
      { name: 'ROW_NUMBER', syntax: 'ROW_NUMBER() OVER (ORDER BY col)', description: 'Unique sequential position.', example: 'ROW_NUMBER() OVER (ORDER BY rating DESC)' },
      { name: 'RANK / DENSE_RANK', syntax: 'RANK() OVER (...) / DENSE_RANK() OVER (...)', description: 'Tie-aware ranking (with / without gaps).', example: 'RANK() OVER (PARTITION BY genre ORDER BY rating DESC)' },
      { name: 'Running aggregate', syntax: 'SUM(col) OVER (ORDER BY d)', description: 'Cumulative total in an order.', example: 'SUM(sales) OVER (ORDER BY month)' },
      { name: 'LAG / LEAD', syntax: 'LAG(col) / LEAD(col) OVER (ORDER BY d)', description: "Previous / next row's value.", example: 'LAG(revenue) OVER (ORDER BY month)' },
      { name: 'PARTITION BY', syntax: 'OVER (PARTITION BY g ORDER BY d)', description: 'Restart the window per group.', example: 'AVG(rating) OVER (PARTITION BY genre)' },
    ],
  },
  {
    category: 'Structure & DML',
    blurb: 'Defining and modifying data.',
    commands: [
      { name: 'CREATE TABLE', syntax: 'CREATE TABLE t (col TYPE, ...)', description: 'Define a new table and its columns.', example: 'CREATE TABLE users (id INT PRIMARY KEY, name TEXT);' },
      { name: 'INSERT', syntax: 'INSERT INTO t (cols) VALUES (...)', description: 'Add rows.', example: "INSERT INTO users (name) VALUES ('Ada');" },
      { name: 'UPDATE', syntax: 'UPDATE t SET col = val WHERE cond', description: 'Modify existing rows.', example: "UPDATE users SET active = 1 WHERE id = 5;" },
      { name: 'DELETE', syntax: 'DELETE FROM t WHERE cond', description: 'Remove rows (all rows without WHERE).', example: 'DELETE FROM logs WHERE old = 1;' },
      { name: 'WITH (CTE)', syntax: 'WITH name AS (query) SELECT ...', description: 'Named temporary result for readable queries.', example: 'WITH top AS (SELECT ...) SELECT * FROM top;' },
      { name: 'CREATE TEMP TABLE', syntax: 'CREATE TEMPORARY TABLE t AS SELECT ...', description: 'Session-scoped staging table.', example: 'CREATE TEMPORARY TABLE hi AS SELECT * FROM films WHERE rating > 8;' },
    ],
  },
];

/** Flattened command count for display. */
export const REFERENCE_COUNT = REFERENCE.reduce((n, c) => n + c.commands.length, 0);
