/**
 * Searchable SQL glossary. Each entry is a term, a plain-language definition,
 * an optional short example, and tags used for filtering. Kept as data so the
 * Glossary page stays a pure renderer.
 */
export interface GlossaryEntry {
  term: string;
  definition: string;
  example?: string;
  /** Slug of the lesson that best covers this term, for a "learn more" link. */
  lesson?: string;
  tags: string[];
}

export const GLOSSARY: GlossaryEntry[] = [
  { term: 'Aggregate function', definition: 'A function that combines many rows into a single summary value, such as COUNT, SUM, AVG, MIN, or MAX.', example: 'SELECT AVG(rating) FROM films;', lesson: 'group-by', tags: ['aggregation', 'functions'] },
  { term: 'Alias', definition: 'A temporary name given to a column or table in a query using AS, to make output clearer or references shorter.', example: 'SELECT price * qty AS total FROM sales;', lesson: 'limit-aliasing', tags: ['basics', 'syntax'] },
  { term: 'CASE expression', definition: "SQL's if/then/else. Returns different values depending on which condition is first true.", example: "CASE WHEN x > 0 THEN 'pos' ELSE 'neg' END", lesson: 'case', tags: ['logic'] },
  { term: 'CTE (Common Table Expression)', definition: 'A named temporary result set defined with WITH at the top of a query, used to make multi-step queries readable.', example: 'WITH t AS (SELECT ...) SELECT * FROM t;', lesson: 'ctes', tags: ['advanced', 'structure'] },
  { term: 'COALESCE', definition: 'Returns the first non-NULL value from its arguments; commonly used to substitute a default for missing data.', example: "COALESCE(phone, 'n/a')", lesson: 'string-functions', tags: ['null', 'functions'] },
  { term: 'Column', definition: 'A named field in a table that holds one attribute across all rows.', lesson: 'setup', tags: ['basics'] },
  { term: 'Correlated subquery', definition: 'A subquery that references a column from the outer query, so it is re-evaluated once per outer row.', lesson: 'subqueries', tags: ['advanced'] },
  { term: 'CROSS JOIN', definition: 'A join with no condition that pairs every row of one table with every row of another (a Cartesian product).', lesson: 'joins', tags: ['joins'] },
  { term: 'DELETE', definition: 'Removes rows from a table that match a condition. Without WHERE, it removes all rows.', example: 'DELETE FROM logs WHERE old = 1;', tags: ['dml'] },
  { term: 'DISTINCT', definition: 'Removes duplicate rows from a result, returning only unique values.', example: 'SELECT DISTINCT country FROM users;', lesson: 'select', tags: ['basics'] },
  { term: 'DENSE_RANK', definition: 'A window function that ranks rows, giving ties the same rank with no gaps afterward (1, 2, 2, 3).', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'Event', definition: 'SQL scheduled to run automatically at intervals, like a database cron job. Requires the event scheduler enabled.', lesson: 'triggers-events', tags: ['mysql', 'automation'] },
  { term: 'EXISTS', definition: 'A predicate that is true if a subquery returns at least one row; often used to test for related records.', lesson: 'subqueries', tags: ['advanced'] },
  { term: 'Foreign key', definition: 'A column whose values reference the primary key of another table, linking related rows across tables.', lesson: 'joins', tags: ['schema', 'joins'] },
  { term: 'GROUP BY', definition: 'Collapses rows into groups so aggregate functions can summarize each group into one row.', example: 'SELECT genre, COUNT(*) FROM films GROUP BY genre;', lesson: 'group-by', tags: ['aggregation'] },
  { term: 'HAVING', definition: 'Filters groups after GROUP BY, using conditions on aggregate values (unlike WHERE, which filters rows first).', example: 'HAVING COUNT(*) > 3', lesson: 'having-vs-where', tags: ['aggregation'] },
  { term: 'INNER JOIN', definition: 'Combines rows from two tables where the join condition matches on both sides; unmatched rows are dropped.', lesson: 'joins', tags: ['joins'] },
  { term: 'INSERT', definition: 'Adds new rows to a table.', example: "INSERT INTO t (a) VALUES (1);", tags: ['dml'] },
  { term: 'Index', definition: 'A data structure that speeds up lookups on one or more columns, at the cost of extra storage and slower writes.', tags: ['performance', 'schema'] },
  { term: 'IN', definition: 'Tests whether a value matches any item in a list or subquery result.', example: "WHERE genre IN ('A', 'B')", lesson: 'where', tags: ['filtering'] },
  { term: 'JOIN', definition: 'Combines rows from two or more tables based on a related column between them.', lesson: 'joins', tags: ['joins'] },
  { term: 'LAG / LEAD', definition: 'Window functions that access a value from a previous (LAG) or following (LEAD) row in an ordered window.', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'LEFT JOIN', definition: 'Returns all rows from the left table plus matching right-table rows; unmatched right columns are NULL.', lesson: 'joins', tags: ['joins'] },
  { term: 'LIMIT', definition: 'Caps the number of rows returned. Pair with ORDER BY for a meaningful "top N".', example: 'ORDER BY rating DESC LIMIT 10', lesson: 'limit-aliasing', tags: ['basics'] },
  { term: 'LIKE', definition: 'Matches text against a pattern using wildcards: % (any characters) and _ (one character).', example: "WHERE name LIKE 'A%'", lesson: 'where', tags: ['filtering', 'text'] },
  { term: 'NULL', definition: 'A marker for a missing or unknown value. It is not equal to anything, so test it with IS NULL / IS NOT NULL.', lesson: 'where', tags: ['null', 'basics'] },
  { term: 'OFFSET', definition: 'Skips a number of rows before returning results; combined with LIMIT for pagination.', example: 'LIMIT 10 OFFSET 20', lesson: 'limit-aliasing', tags: ['basics'] },
  { term: 'ORDER BY', definition: 'Sorts the result rows by one or more columns, ascending (ASC, default) or descending (DESC).', lesson: 'select', tags: ['basics'] },
  { term: 'OVER()', definition: 'The clause that turns an aggregate into a window function, defining the set of rows it operates over.', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'PARTITION BY', definition: 'Divides rows into groups for a window function, which restarts its calculation for each partition, keeping all rows.', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'Primary key', definition: 'A column (or set) whose value uniquely identifies each row in a table.', lesson: 'setup', tags: ['schema', 'basics'] },
  { term: 'Query', definition: 'A request for data written in SQL, typically starting with SELECT.', lesson: 'select', tags: ['basics'] },
  { term: 'RANK', definition: 'A window function that ranks rows, giving ties the same rank and then skipping (1, 2, 2, 4).', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'ROW_NUMBER', definition: 'A window function assigning a unique sequential number to each row in an ordered window, even for ties.', lesson: 'window-functions', tags: ['window', 'advanced'] },
  { term: 'Row', definition: 'A single record in a table, spanning all its columns.', lesson: 'setup', tags: ['basics'] },
  { term: 'Schema', definition: "The structure of a database: its tables, columns, types, and relationships.", lesson: 'setup', tags: ['schema'] },
  { term: 'SELECT', definition: 'The statement that reads and returns rows from one or more tables.', example: 'SELECT name FROM users;', lesson: 'select', tags: ['basics'] },
  { term: 'Stored procedure', definition: 'A named, reusable block of SQL saved in the database and executed with CALL; supports parameters and control flow.', lesson: 'stored-procedures', tags: ['mysql', 'advanced'] },
  { term: 'Subquery', definition: 'A query nested inside another query, whose result the outer query uses.', lesson: 'subqueries', tags: ['advanced'] },
  { term: 'Temporary table', definition: 'A session-scoped table for staging intermediate results, automatically dropped when the session ends.', lesson: 'temp-tables', tags: ['advanced'] },
  { term: 'Trigger', definition: 'SQL that runs automatically in response to an INSERT, UPDATE, or DELETE on a table.', lesson: 'triggers-events', tags: ['mysql', 'automation'] },
  { term: 'UNION', definition: 'Stacks the rows of two same-shaped result sets into one, removing duplicates (UNION ALL keeps them).', lesson: 'unions', tags: ['combining'] },
  { term: 'UPDATE', definition: 'Modifies existing rows in a table that match a condition.', example: "UPDATE t SET a = 1 WHERE id = 5;", tags: ['dml'] },
  { term: 'WHERE', definition: 'Filters rows, keeping only those for which the condition is true. Runs before GROUP BY and SELECT.', lesson: 'where', tags: ['filtering', 'basics'] },
  { term: 'Window function', definition: 'A function that computes across a set of rows related to the current row without collapsing them, using OVER().', lesson: 'window-functions', tags: ['window', 'advanced'] },
];
