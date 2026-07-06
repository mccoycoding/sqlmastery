import type { Project } from '../../types/project';

/**
 * Capstone 1 — Data Cleaning.
 * A deliberately messy `raw_customers` table: duplicate rows, NULLs, padded and
 * mixed-case text, inconsistent country names, malformed dates, and an invalid
 * email. The learner cleans it in place, step by step, mirroring a real ETL
 * "land raw → clean → analysis-ready" workflow.
 *
 * Each transform step's `check` returns a single `ok` (1 = success) column so
 * validation reflects the resulting table state, not a specific query text.
 */

const SEED = `
CREATE TABLE raw_customers (
  id INTEGER PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  country TEXT,
  signup_date TEXT,
  spend TEXT
);
INSERT INTO raw_customers (id, full_name, email, country, signup_date, spend) VALUES
  (1,'  Ada Lovelace ','ADA@Example.com','United Kingdom','2021-03-15','1200.50'),
  (2,'grace hopper','grace@navy.mil','usa','2021/06/01','980'),
  (3,'Alan Turing','alan@bletchley.org','UK','2020-01-20','1500.00'),
  (4,'  KATHERINE JOHNSON','kj@nasa.gov','USA','2021-09-10',NULL),
  (5,'Radia Perlman','radia@example.com','United States','2022-02-28','760.25'),
  (6,'grace hopper','grace@navy.mil','usa','2021/06/01','980'),
  (7,'Margaret Hamilton','not-an-email','United States','2022-05-14','640'),
  (8,'Barbara Liskov','barbara@mit.edu','United Kingdom',NULL,'1100'),
  (9,'  Ada Lovelace ','ADA@Example.com','United Kingdom','2021-03-15','1200.50'),
  (10,'Dorothy Vaughan','dorothy@nasa.gov','US','2020-11-30','870.00');
`.trim();

export const dataCleaningProject: Project = {
  slug: 'data-cleaning',
  title: 'Data Cleaning Project',
  subtitle: 'Turn a messy, real-world customer export into an analysis-ready table.',

  intro: [
    { kind: 'paragraph', text: 'You have just received a `raw_customers` export from another system, and — as always — it is messy. There are **duplicate rows**, **missing values**, **inconsistent country names**, **padded and mixed-case text**, **malformed dates**, and at least one **invalid email**. Before anyone can analyze this data, it has to be cleaned.' },
    { kind: 'paragraph', text: 'You will fix it **in place**, one problem at a time, exactly as you would in a real ETL pipeline: land the raw data, clean it step by step, and end with a table you can trust. Each step changes the data, and later steps build on earlier fixes — so work through them in order. Use **Run** to preview, then **Check step** to validate.' },
    { kind: 'callout', tone: 'warning', title: 'This project mutates the data', text: 'Unlike the lessons, your `UPDATE` and `DELETE` statements permanently change the working table for this session. If you get tangled up, use **Reset project** to restore the original messy data and start over.' },
    { kind: 'diagram-table', name: 'raw_customers (a peek at the mess)', columns: [{ name: 'full_name' }, { name: 'country' }, { name: 'signup_date' }, { name: 'spend' }], rows: [["'  Ada Lovelace '", 'United Kingdom', '2021-03-15', '1200.50'], ["'grace hopper'", 'usa', '2021/06/01', '980'], ["'grace hopper' (dup)", 'usa', '2021/06/01', '980'], ["'KATHERINE JOHNSON'", 'USA', '2021-09-10', 'NULL']], caption: 'Padded names, mixed-case countries, slash-dates, a duplicate, and a NULL spend.' },
  ],

  seedSql: SEED,
  tables: [
    { name: 'raw_customers', columns: [
      { name: 'id', type: 'INTEGER', note: 'key' },
      { name: 'full_name', type: 'TEXT' },
      { name: 'email', type: 'TEXT' },
      { name: 'country', type: 'TEXT' },
      { name: 'signup_date', type: 'TEXT' },
      { name: 'spend', type: 'TEXT' },
    ]},
  ],

  steps: [
    {
      id: 'dc1', kind: 'read',
      title: 'Survey the damage',
      content: [
        { kind: 'paragraph', text: 'Always start by *looking*. Select every row so you can see the problems first-hand — the padding, the casing, the duplicate, the NULLs. Order by `full_name` so the duplicate pairs sit next to each other.' },
      ],
      starter: 'SELECT *\nFROM raw_customers\nORDER BY full_name;',
      solution: 'SELECT *\nFROM raw_customers\nORDER BY full_name;',
      hints: ['Just select everything and order by full_name.'],
      explanation: 'Surveying the raw data first is the habit that prevents blind, destructive edits. You can now see the duplicated Grace/Ada rows, the padding, and the inconsistent countries.',
    },
    {
      id: 'dc2', kind: 'transform',
      title: 'Trim whitespace from names',
      content: [
        { kind: 'paragraph', text: 'Several names have leading/trailing spaces (e.g. `"  Ada Lovelace "`). Padding breaks grouping and matching. **Update** `full_name` to its `TRIM`med value for every row.' },
      ],
      starter: 'UPDATE raw_customers\nSET full_name = ...;',
      solution: 'UPDATE raw_customers\nSET full_name = TRIM(full_name);',
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE full_name <> TRIM(full_name);",
      hints: ['Use `UPDATE raw_customers SET full_name = TRIM(full_name);`.', 'No WHERE needed — you want to trim every row.'],
      explanation: 'TRIM removes the surrounding spaces from every name. The check confirms no row still differs from its trimmed form.',
    },
    {
      id: 'dc3', kind: 'transform',
      title: 'Standardize name capitalization',
      content: [
        { kind: 'paragraph', text: 'Names are inconsistently cased: `"grace hopper"`, `"KATHERINE JOHNSON"`. Normalize the **first letter to uppercase and the rest to lowercase** for the *first word*. For simplicity here, apply this to the whole `full_name` using `UPPER(SUBSTR(...,1,1)) || LOWER(SUBSTR(...,2))`.' },
        { kind: 'callout', tone: 'info', title: 'Real-world note', text: 'True title-casing every word (so "grace hopper" → "Grace Hopper") needs splitting on spaces, which SQL does awkwardly. Production pipelines often do this step in application code. Here we normalize the whole string to demonstrate the technique.' },
      ],
      starter: 'UPDATE raw_customers\nSET full_name = ...;',
      solution: "UPDATE raw_customers\nSET full_name = UPPER(SUBSTR(full_name, 1, 1)) || LOWER(SUBSTR(full_name, 2));",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE full_name <> UPPER(SUBSTR(full_name,1,1)) || LOWER(SUBSTR(full_name,2));",
      hints: ['First char uppercased: `UPPER(SUBSTR(full_name, 1, 1))`.', 'Rest lowercased: `LOWER(SUBSTR(full_name, 2))`.', 'Concatenate them with `||`.'],
      explanation: 'Splitting each name into its first character and remainder, uppercasing one and lowercasing the other, gives a consistent capitalization for the leading word.',
    },
    {
      id: 'dc4', kind: 'transform',
      title: 'Standardize country names',
      content: [
        { kind: 'paragraph', text: 'The `country` column is a mess: `usa`, `USA`, `US`, `United States` all mean one country; `UK` and `United Kingdom` another. Consolidate them into two canonical values: **\'United States\'** and **\'United Kingdom\'**.' },
      ],
      starter: "-- Two UPDATEs, one per country group\nUPDATE raw_customers\nSET country = 'United States'\nWHERE ...;\n\nUPDATE raw_customers\nSET country = 'United Kingdom'\nWHERE ...;",
      solution: "UPDATE raw_customers\nSET country = 'United States'\nWHERE LOWER(country) IN ('usa', 'us', 'united states');\nUPDATE raw_customers\nSET country = 'United Kingdom'\nWHERE LOWER(country) IN ('uk', 'united kingdom');",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE country NOT IN ('United States', 'United Kingdom');",
      hints: ['Use `LOWER(country) IN (...)` to catch every spelling of one country.', "First UPDATE sets 'United States' where LOWER(country) IN ('usa','us','united states').", "Second UPDATE sets 'United Kingdom' where LOWER(country) IN ('uk','united kingdom')."],
      explanation: 'Mapping every variant spelling to a single canonical value makes the country column reliable for grouping. The check confirms only the two canonical names remain.',
    },
    {
      id: 'dc5', kind: 'transform',
      title: 'Fix malformed dates',
      content: [
        { kind: 'paragraph', text: 'Some `signup_date` values use slashes (`2021/06/01`) instead of the ISO `2021-06-01`. Standardize them by **replacing `/` with `-`** so every date is ISO-formatted `YYYY-MM-DD`.' },
        { kind: 'callout', tone: 'info', title: 'Why ISO dates', text: 'The `YYYY-MM-DD` format sorts correctly as text and is what SQL date functions expect. Inconsistent separators break both. In MySQL you might use `STR_TO_DATE`; here a simple `REPLACE` normalizes the separator.' },
      ],
      starter: "UPDATE raw_customers\nSET signup_date = ...\nWHERE signup_date IS NOT NULL;",
      solution: "UPDATE raw_customers\nSET signup_date = REPLACE(signup_date, '/', '-')\nWHERE signup_date IS NOT NULL;",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE signup_date LIKE '%/%';",
      hints: ["Use `REPLACE(signup_date, '/', '-')`.", 'Guard against NULL with `WHERE signup_date IS NOT NULL`.'],
      explanation: 'REPLACE swaps the slashes for hyphens, giving uniform ISO dates. The check confirms no slash-formatted date remains.',
    },
    {
      id: 'dc6', kind: 'transform',
      title: 'Handle the invalid email',
      content: [
        { kind: 'paragraph', text: 'Row 7 (Margaret Hamilton) has `not-an-email` in the `email` column — clearly invalid. A reasonable cleaning rule: set emails that do **not contain an `@`** to `NULL`, marking them as missing rather than keeping bad data.' },
      ],
      starter: "UPDATE raw_customers\nSET email = NULL\nWHERE ...;",
      solution: "UPDATE raw_customers\nSET email = NULL\nWHERE email NOT LIKE '%@%';",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE email IS NOT NULL AND email NOT LIKE '%@%';",
      hints: ["A valid email contains '@' — test with `email LIKE '%@%'`.", "Set to NULL where it does NOT: `WHERE email NOT LIKE '%@%'`."],
      explanation: 'Nulling out clearly invalid emails is safer than leaving garbage that downstream code might trust. The check confirms no non-NULL email lacks an @.',
    },
    {
      id: 'dc7', kind: 'transform',
      title: 'Fill missing spend with 0',
      content: [
        { kind: 'paragraph', text: 'Katherine Johnson\u2019s `spend` is `NULL`. For this analysis, treat a missing spend as **0**. Update NULL `spend` values to the string `\'0\'` (the column is text for now).' },
        { kind: 'callout', tone: 'warning', title: 'Judgement call', text: 'Filling NULLs with 0 is a *decision*, not a default. Sometimes NULL ("unknown") should stay NULL rather than become a real value. Here, 0 is a defensible choice for a spend total, but always ask whether "missing" and "zero" truly mean the same thing.' },
      ],
      starter: "UPDATE raw_customers\nSET spend = '0'\nWHERE ...;",
      solution: "UPDATE raw_customers\nSET spend = '0'\nWHERE spend IS NULL;",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM raw_customers\nWHERE spend IS NULL;",
      hints: ['Target the missing rows with `WHERE spend IS NULL`.', "Set them to '0'."],
      explanation: 'Replacing NULL spend with 0 lets downstream sums and averages work without special-casing missing values — a deliberate, documented choice.',
    },
    {
      id: 'dc8', kind: 'transform',
      title: 'Remove duplicate rows',
      content: [
        { kind: 'paragraph', text: 'Grace Hopper (ids 2 & 6) and Ada Lovelace (ids 1 & 9) each appear twice — identical except for `id`. Remove the duplicates, **keeping the row with the smallest `id`** in each group.' },
        { kind: 'paragraph', text: 'The classic pattern: delete rows whose `id` is greater than the *minimum* `id` among rows sharing the same identifying columns (here, `full_name`).' },
      ],
      starter: "DELETE FROM raw_customers\nWHERE id NOT IN (\n  SELECT MIN(id) FROM raw_customers GROUP BY ...\n);",
      solution: "DELETE FROM raw_customers\nWHERE id NOT IN (\n  SELECT MIN(id) FROM raw_customers GROUP BY full_name\n);",
      check: "SELECT CASE WHEN COUNT(*) = 0 THEN 1 ELSE 0 END AS ok\nFROM (\n  SELECT full_name FROM raw_customers GROUP BY full_name HAVING COUNT(*) > 1\n);",
      hints: ['Group by the identifying column (`full_name`) and keep `MIN(id)` per group.', 'Delete every row whose id is NOT one of those minimums.', 'The subquery `SELECT MIN(id) FROM raw_customers GROUP BY full_name` lists the survivors.'],
      explanation: 'Keeping the minimum id per name and deleting the rest removes exact duplicates deterministically. The check confirms no full_name appears more than once.',
    },
    {
      id: 'dc9', kind: 'read',
      title: 'Verify the clean result',
      content: [
        { kind: 'paragraph', text: 'The data should now be clean: trimmed and consistently-cased names, canonical countries, ISO dates, valid-or-NULL emails, no NULL spend, and no duplicates. Select the final table ordered by `id` to admire your analysis-ready dataset.' },
      ],
      starter: 'SELECT *\nFROM raw_customers\nORDER BY id;',
      solution: 'SELECT *\nFROM raw_customers\nORDER BY id;',
      hints: ['Just select everything ordered by id and confirm it looks clean.'],
      explanation: 'This is analysis-ready data: consistent, de-duplicated, and typed sensibly. The transformation from the raw export to this is the core of real data work.',
    },
  ],

  conclusion: [
    { kind: 'heading', text: 'What you practiced' },
    { kind: 'list', ordered: false, items: [
      'Surveying raw data before editing it.',
      'Trimming whitespace and normalizing text case.',
      'Consolidating inconsistent categorical values (countries).',
      'Standardizing date formats.',
      'Handling invalid and missing values deliberately.',
      'De-duplicating with the `MIN(id)` group pattern.',
    ] },
    { kind: 'paragraph', text: 'These are the exact moves that turn a messy export into something you can analyze — and they make up a large share of real data work. Next up: the **Exploratory Data Analysis** project, where you put clean data to work answering business questions.' },
  ],
};
