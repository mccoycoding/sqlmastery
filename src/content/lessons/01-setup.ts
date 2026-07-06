import type { Lesson } from '../../types/lesson';

/**
 * Module 1 — Installing MySQL & Database Setup (MySQL walkthrough).
 * The concepts (what a database/table is, how to install MySQL, connecting)
 * are MySQL-oriented and read-only. The playground offers a tiny live sandbox
 * of basic SELECTs (SQLite-compatible) so absolute beginners can try a query
 * immediately, reinforcing the "a table is rows and columns" idea.
 */

const SEED = `
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT,
  major TEXT,
  gpa REAL
);
INSERT INTO students (id, name, major, gpa) VALUES
  (1,'Maya','Computer Science',3.8),
  (2,'Liam','Biology',3.5),
  (3,'Noor','Mathematics',3.9),
  (4,'Owen','History',3.2),
  (5,'Priya','Computer Science',3.7);
`.trim();

const TABLES = [
  { name: 'students', columns: [
    { name: 'id', type: 'INTEGER', note: 'key' },
    { name: 'name', type: 'TEXT' },
    { name: 'major', type: 'TEXT' },
    { name: 'gpa', type: 'REAL' },
  ]},
];

export const setupLesson: Lesson = {
  slug: 'setup',

  content: [
    { kind: 'callout', tone: 'info', title: 'About this module', text: 'This is a **conceptual + setup** lesson centered on **MySQL**. The install steps and commands below are MySQL-specific and meant to be followed on your own machine. The interactive Playground here runs a tiny in-browser database so you can try your very first `SELECT` right away — no install required to start learning.' },

    { kind: 'paragraph', text: 'Before you can query data, you need somewhere for it to live. This lesson explains what a database actually *is*, gets **MySQL** installed on your machine, and shows how to connect and create your first table. Everything after this builds on these foundations.' },

    { kind: 'heading', text: 'What is a database?' },
    { kind: 'paragraph', text: 'A **database** is an organized collection of data managed by a program called a **database management system** (DBMS). MySQL is one of the most popular DBMSs — free, fast, and everywhere. Inside a database, data lives in **tables**: grids of **rows** (records) and **columns** (fields), much like a spreadsheet, but far more powerful and reliable at scale.' },
    { kind: 'diagram-table', name: 'students', columns: [{ name: 'id', isKey: true }, { name: 'name' }, { name: 'major' }, { name: 'gpa' }], rows: [[1, 'Maya', 'Computer Science', 3.8], [2, 'Liam', 'Biology', 3.5], [3, 'Noor', 'Mathematics', 3.9]], caption: 'A table: each row is one student, each column one attribute. `id` uniquely identifies each row.' },

    { kind: 'heading', text: 'Key vocabulary' },
    { kind: 'list', ordered: false, items: [
      '**Table** — a named grid of data (e.g. `students`).',
      '**Row / record** — one entry (one student).',
      '**Column / field** — one attribute across all rows (e.g. `gpa`).',
      '**Primary key** — a column whose value uniquely identifies each row (here, `id`). No two rows share it.',
      '**Schema** — the structure: the tables, their columns, and the types those columns hold.',
      '**Query** — a request for data, written in SQL (Structured Query Language).',
    ] },

    { kind: 'heading', text: 'Installing MySQL' },
    { kind: 'paragraph', text: 'MySQL runs on Windows, macOS, and Linux. Pick the path for your system:' },
    { kind: 'list', ordered: true, items: [
      '**Windows** — download the **MySQL Installer** from dev.mysql.com and run it; choose the "Developer Default" setup, which includes the server and MySQL Workbench (a graphical client).',
      '**macOS** — the simplest route is Homebrew: run `brew install mysql`, then `brew services start mysql` to launch the server.',
      '**Linux (Ubuntu/Debian)** — `sudo apt update && sudo apt install mysql-server`, then `sudo systemctl start mysql`.',
    ] },
    { kind: 'callout', tone: 'tip', title: 'Secure the install', text: 'After installing, run `mysql_secure_installation`. It sets a root password and removes insecure defaults. On a learning machine you can accept most prompts, but always set a password you will remember.' },

    { kind: 'heading', text: 'Connecting to MySQL' },
    { kind: 'paragraph', text: 'Once the server is running, connect with the command-line client. The `-u` flag names the user and `-p` prompts for the password:' },
    { kind: 'code', sql: '-- In your terminal (not a SQL editor):\n-- mysql -u root -p\n\n-- Once connected, you are at the mysql> prompt.', title: 'Starting the MySQL client' },
    { kind: 'paragraph', text: 'Prefer a graphical tool? **MySQL Workbench** (bundled on Windows, downloadable elsewhere) gives you a visual editor, results grids, and schema browsers. Both talk to the same server; use whichever you like.' },

    { kind: 'heading', text: 'Creating a database and table' },
    { kind: 'paragraph', text: 'A fresh MySQL server has no data yet. You create a database, select it, then create tables inside it:' },
    { kind: 'code', sql: "CREATE DATABASE school;\nUSE school;\n\nCREATE TABLE students (\n  id   INT PRIMARY KEY AUTO_INCREMENT,\n  name VARCHAR(100) NOT NULL,\n  major VARCHAR(100),\n  gpa  DECIMAL(3,2)\n);", title: 'MySQL: create a database and a table' },
    { kind: 'list', ordered: false, items: [
      '`CREATE DATABASE school` makes a new, empty database.',
      '`USE school` selects it as the target for following commands.',
      '`CREATE TABLE` defines a table\u2019s columns and their **types**.',
      '`INT`, `VARCHAR(100)`, `DECIMAL(3,2)` are MySQL data types (whole number, text up to 100 chars, a decimal with 2 places).',
      '`PRIMARY KEY AUTO_INCREMENT` makes `id` a unique, auto-numbered key.',
      '`NOT NULL` means the column must always have a value.',
    ] },
    { kind: 'callout', tone: 'info', title: 'MySQL vs SQLite types', text: 'MySQL asks you to declare specific types (`INT`, `VARCHAR`, `DECIMAL`, `DATE`, …). The in-browser SQLite engine used elsewhere in this course is more relaxed about types. The *ideas* are the same; when you move to real MySQL, you will simply be more explicit about column types.' },

    { kind: 'heading', text: 'Adding and reading data' },
    { kind: 'code', sql: "INSERT INTO students (name, major, gpa) VALUES\n  ('Maya', 'Computer Science', 3.8),\n  ('Liam', 'Biology', 3.5);\n\nSELECT * FROM students;", title: 'Insert rows, then read them back' },
    { kind: 'paragraph', text: 'You do not list `id` in the INSERT because `AUTO_INCREMENT` fills it automatically. `SELECT * FROM students` then returns every row — your first real query. From here, the rest of the course teaches you how to ask far more interesting questions.' },

    { kind: 'heading', text: 'A few useful MySQL commands' },
    { kind: 'list', ordered: false, items: [
      '`SHOW DATABASES;` — list all databases on the server.',
      '`SHOW TABLES;` — list tables in the current database.',
      '`DESCRIBE students;` — show a table\u2019s columns and types.',
      '`USE dbname;` — switch the active database.',
    ] },

    { kind: 'heading', text: 'Try it now (in-browser sandbox)' },
    { kind: 'paragraph', text: 'The Playground tab has a small `students` table already loaded in your browser. Even before you install MySQL, you can run your first `SELECT` there — for example `SELECT name, gpa FROM students ORDER BY gpa DESC;`. Everything you learn transfers directly to MySQL.' },
  ],

  playground: {
    schemaId: 'students-setup',
    seedSql: SEED,
    tables: TABLES,
    starterQuery: `-- Your very first query! Press Run.
SELECT name, major, gpa
FROM students
ORDER BY gpa DESC;`,
    solution: `SELECT major,
       COUNT(*) AS students,
       ROUND(AVG(gpa), 2) AS avg_gpa
FROM students
GROUP BY major
ORDER BY avg_gpa DESC;`,
  },

  exercises: [
    {
      id: 'set-e1', difficulty: 'easy',
      objective: 'Select every column and row from the `students` table.',
      starter: 'SELECT ...\nFROM students;',
      hints: ['`*` means "all columns".', 'The table is named `students`.'],
      solution: 'SELECT *\nFROM students;',
      explanation: '`SELECT * FROM students` returns all columns for every row — the simplest possible query.',
    },
    {
      id: 'set-e2', difficulty: 'easy',
      objective: 'Show just the `name` and `major` of every student.',
      starter: 'SELECT ...\nFROM students;',
      hints: ['Name the two columns after SELECT, comma-separated.'],
      solution: 'SELECT name, major\nFROM students;',
      explanation: 'Listing specific columns projects only those, rather than all of them.',
    },
    {
      id: 'set-m1', difficulty: 'medium',
      objective: 'List students with a GPA of 3.7 or higher, highest GPA first. Show `name` and `gpa`.',
      starter: 'SELECT name, gpa\nFROM students;',
      hints: ['Filter with WHERE gpa >= 3.7.', 'Sort with ORDER BY gpa DESC.'],
      solution: 'SELECT name, gpa\nFROM students\nWHERE gpa >= 3.7\nORDER BY gpa DESC;',
      explanation: 'WHERE keeps the high-GPA students; ORDER BY gpa DESC ranks them best-first — a preview of the WHERE lesson.',
    },
    {
      id: 'set-m2', difficulty: 'medium',
      objective: "Show only the Computer Science students\u2019 names, alphabetically.",
      starter: 'SELECT name, major\nFROM students;',
      hints: ["Filter with WHERE major = 'Computer Science' (text in quotes).", 'ORDER BY name.'],
      solution: "SELECT name\nFROM students\nWHERE major = 'Computer Science'\nORDER BY name;",
      explanation: 'A text filter needs single quotes; ordering by name lists the matching students alphabetically.',
    },
    {
      id: 'set-h1', difficulty: 'hard',
      objective: 'Count how many students are in each `major`. Show `major` and the count `students`, most first.',
      starter: 'SELECT major\nFROM students;',
      hints: ['Group by major.', 'COUNT(*) gives the size of each group.', 'ORDER BY the count descending.'],
      solution: 'SELECT major, COUNT(*) AS students\nFROM students\nGROUP BY major\nORDER BY students DESC;',
      explanation: 'GROUP BY major forms one group per major; COUNT(*) sizes each — a taste of the GROUP BY lesson.',
    },
    {
      id: 'set-h2', difficulty: 'hard',
      objective: 'Show each `major` with its average GPA (`avg_gpa`, 2 decimals), highest average first.',
      starter: 'SELECT major\nFROM students\nGROUP BY major;',
      hints: ['AVG(gpa) per major.', 'Wrap in ROUND(..., 2).', 'ORDER BY avg_gpa DESC.'],
      solution: 'SELECT major, ROUND(AVG(gpa), 2) AS avg_gpa\nFROM students\nGROUP BY major\nORDER BY avg_gpa DESC;',
      explanation: 'Grouping by major lets AVG(gpa) compute a per-major average, rounded for display and ranked highest-first.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'set-q1', question: 'What is a table in a database?', options: ['A single value', 'A grid of rows and columns holding data', 'A query', 'A backup file'], correctIndex: 1, explanation: 'A table organizes data as rows (records) and columns (fields).' },
      { id: 'set-q2', question: 'What does a primary key guarantee?', options: ['Fast sorting', 'Each row is uniquely identified', 'Encryption', 'Automatic backups'], correctIndex: 1, explanation: 'A primary key uniquely identifies each row; no two rows share the same value.' },
      { id: 'set-q3', question: 'Which command creates a new database in MySQL?', options: ['`NEW DATABASE`', '`CREATE DATABASE name`', '`MAKE DB name`', '`ADD DATABASE`'], correctIndex: 1, explanation: 'CREATE DATABASE name makes a new, empty database.' },
      { id: 'set-q4', question: 'What does `USE school;` do?', options: ['Deletes the school database', 'Selects school as the active database', 'Creates a table', 'Lists tables'], correctIndex: 1, explanation: 'USE selects which database subsequent commands operate on.' },
      { id: 'set-q5', question: 'What does `AUTO_INCREMENT` do for an id column?', options: ['Encrypts it', 'Automatically assigns the next unique number', 'Sorts the table', 'Deletes duplicates'], correctIndex: 1, explanation: 'AUTO_INCREMENT auto-generates a unique, increasing value for each new row.' },
      { id: 'set-q6', question: 'Which command shows a table\u2019s columns and types in MySQL?', options: ['`SHOW COLUMNS ONLY`', '`DESCRIBE tablename`', '`LIST tablename`', '`COLUMNS tablename`'], correctIndex: 1, explanation: 'DESCRIBE tablename (or DESC) lists a table\u2019s columns, types, and key info.' },
    ],
    challenges: [
      { id: 'set-c1', prompt: 'From the sandbox `students` table, return every student\u2019s `name` and `gpa`, highest GPA first.', solution: 'SELECT name, gpa FROM students ORDER BY gpa DESC;', hint: 'SELECT the two columns, ORDER BY gpa DESC.' },
      { id: 'set-c2', prompt: 'Return the number of students in each major: `major`, `students`.', solution: 'SELECT major, COUNT(*) AS students FROM students GROUP BY major ORDER BY students DESC;', hint: 'GROUP BY major with COUNT(*).' },
    ],
  },

  summary: {
    takeaways: [
      'A database organizes data into tables of rows and columns, managed by a DBMS like MySQL.',
      'A primary key uniquely identifies each row; the schema defines the structure.',
      'Install MySQL for your OS, secure it, then connect with the `mysql` client or Workbench.',
      '`CREATE DATABASE`, `USE`, and `CREATE TABLE` set up where your data lives.',
      '`INSERT` adds rows; `SELECT * FROM table` reads them back — your first query.',
    ],
    cheatSheet: [
      { syntax: 'mysql -u root -p', meaning: 'Connect to MySQL from the terminal.' },
      { syntax: 'CREATE DATABASE name;', meaning: 'Make a new database.' },
      { syntax: 'USE name;', meaning: 'Select the active database.' },
      { syntax: 'CREATE TABLE t (col TYPE, …);', meaning: 'Define a table and its columns.' },
      { syntax: 'SHOW TABLES; / DESCRIBE t;', meaning: 'List tables / inspect a table\u2019s columns.' },
      { syntax: 'INSERT INTO t (…) VALUES (…);', meaning: 'Add rows.' },
    ],
    mistakes: [
      'Forgetting to `USE` a database, so commands have no target.',
      'Skipping `mysql_secure_installation`, leaving an insecure default setup.',
      'Confusing the terminal `mysql` client commands with SQL run inside an editor.',
      'Declaring the wrong column types (e.g. text in a numeric column) in MySQL.',
    ],
    bestPractices: [
      'Choose clear table and column names in lower_snake_case.',
      'Give every table a primary key.',
      'Pick appropriate column types in MySQL (`INT`, `VARCHAR`, `DATE`, `DECIMAL`).',
      'Use a GUI like Workbench alongside the CLI while you are learning.',
    ],
  },
};
