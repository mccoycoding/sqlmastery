import type { PlaygroundConfig } from '../../types/playground';

/**
 * Default dataset for the standalone Playground: a tiny company DB with
 * employees + departments, enough to demo SELECT, WHERE, JOIN, GROUP BY.
 * Lesson-specific schemas live alongside their lessons in Phase 5.
 */
export const SANDBOX_CONFIG: PlaygroundConfig = {
  schemaId: 'sandbox-company',
  tables: [
    { name: 'departments', columns: [
      { name: 'id', type: 'INTEGER', note: 'key' },
      { name: 'name', type: 'TEXT' },
      { name: 'budget', type: 'INTEGER' },
    ]},
    { name: 'employees', columns: [
      { name: 'id', type: 'INTEGER', note: 'key' },
      { name: 'name', type: 'TEXT' },
      { name: 'dept_id', type: 'INTEGER' },
      { name: 'salary', type: 'INTEGER' },
      { name: 'hired', type: 'TEXT' },
    ]},
  ],
  starterQuery: `-- Try it: list employees with their department
SELECT e.name, d.name AS department, e.salary
FROM employees e
JOIN departments d ON e.dept_id = d.id
ORDER BY e.salary DESC;`,
  solution: `SELECT d.name AS department, COUNT(*) AS headcount, ROUND(AVG(e.salary)) AS avg_salary
FROM employees e
JOIN departments d ON e.dept_id = d.id
GROUP BY d.name
ORDER BY avg_salary DESC;`,
  seedSql: `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT, budget INTEGER);
INSERT INTO departments VALUES
  (1,'Engineering',1200000),(2,'Sales',800000),
  (3,'Marketing',500000),(4,'Support',300000);

CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept_id INTEGER, salary INTEGER, hired TEXT);
INSERT INTO employees VALUES
  (1,'Ada Lovelace',1,105000,'2019-03-01'),
  (2,'Grace Hopper',1,98000,'2020-06-15'),
  (3,'Alan Turing',1,112000,'2018-01-20'),
  (4,'Katherine Johnson',2,87000,'2021-09-10'),
  (5,'Dorothy Vaughan',2,91000,'2019-11-05'),
  (6,'Margaret Hamilton',3,79000,'2022-02-28'),
  (7,'Radia Perlman',4,72000,'2023-01-12'),
  (8,'Barbara Liskov',1,120000,'2017-08-01');
`.trim(),
};
