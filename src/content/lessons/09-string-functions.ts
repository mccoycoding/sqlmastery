import type { Lesson } from '../../types/lesson';

/** Module 9 — String Functions. Transforming and cleaning text inside queries. */

const SEED = `
CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  city TEXT
);
INSERT INTO contacts (id, full_name, email, phone, city) VALUES
  (1,'  Ada Lovelace ','ADA@Example.com','+1-202-555-0100','London'),
  (2,'grace hopper','grace.hopper@navy.MIL','202.555.0142','New York'),
  (3,'Alan Turing','alan@bletchley.org','(202) 555 0165','Manchester'),
  (4,'  KATHERINE JOHNSON','kj@nasa.gov','2025550187','Hampton'),
  (5,'Radia  Perlman','radia@example.com',NULL,'Boston');
`.trim();

const TABLES = [
  { name: 'contacts', columns: [
    { name: 'id', type: 'INTEGER', note: 'key' },
    { name: 'full_name', type: 'TEXT' },
    { name: 'email', type: 'TEXT' },
    { name: 'phone', type: 'TEXT' },
    { name: 'city', type: 'TEXT' },
  ]},
];

export const stringFunctionsLesson: Lesson = {
  slug: 'string-functions',

  content: [
    { kind: 'paragraph', text: 'Real-world text is messy: inconsistent capitalization, stray whitespace, values that need splitting or combining. **String functions** let you transform text right inside a query — cleaning it up, extracting parts, or building new strings — without changing the stored data. These are the everyday tools of data cleaning.' },

    { kind: 'callout', tone: 'info', title: 'Dialect note up front', text: 'String functions vary more between databases than almost anything else. This lesson runs on SQLite (our browser engine); where MySQL differs, it is flagged. The *concepts* transfer everywhere even when a function name changes.' },

    { kind: 'heading', text: 'Case: UPPER and LOWER' },
    { kind: 'code', sql: "SELECT full_name,\n       UPPER(city) AS city_upper,\n       LOWER(email) AS email_lower\nFROM contacts;", title: 'Normalize case' },
    { kind: 'paragraph', text: 'Lowercasing emails is a classic normalization — `ADA@Example.com` and `ada@example.com` should be treated as the same address. Uppercasing/lowercasing before comparing makes matches case-insensitive.' },

    { kind: 'heading', text: 'Trimming whitespace: TRIM' },
    { kind: 'paragraph', text: 'Notice several names have leading/trailing spaces (`"  Ada Lovelace "`). `TRIM` removes them; `LTRIM` and `RTRIM` trim only the left or right side.' },
    { kind: 'code', sql: "SELECT '[' || full_name || ']' AS raw,\n       '[' || TRIM(full_name) || ']' AS trimmed\nFROM contacts;", title: 'Brackets reveal the stray spaces' },
    { kind: 'callout', tone: 'tip', title: 'Why the brackets', text: 'Wrapping a value in literal brackets with `||` makes invisible whitespace visible in the output — a handy debugging trick when you suspect padding.' },

    { kind: 'heading', text: 'Length and concatenation' },
    { kind: 'list', ordered: false, items: [
      '`LENGTH(s)` — number of characters.',
      '`s1 || s2` — concatenate (SQLite/Postgres). **MySQL uses `CONCAT(s1, s2)`** instead — `||` is not string concat there by default.',
    ] },
    { kind: 'code', sql: "SELECT full_name,\n       LENGTH(TRIM(full_name)) AS name_length,\n       TRIM(full_name) || ' <' || LOWER(email) || '>' AS display\nFROM contacts;", title: 'Build a display string' },

    { kind: 'heading', text: 'Extracting parts: SUBSTR' },
    { kind: 'paragraph', text: '`SUBSTR(string, start, length)` pulls out a piece. Positions are **1-based** — the first character is position 1, not 0.' },
    { kind: 'code', sql: "SELECT phone,\n       SUBSTR(phone, 1, 3) AS first_three\nFROM contacts;", title: 'First three characters' },

    { kind: 'heading', text: 'Finding and replacing' },
    { kind: 'list', ordered: false, items: [
      '`REPLACE(s, find, with)` — swap all occurrences of a substring.',
      '`INSTR(s, sub)` — position of the first occurrence (0 if not found). **MySQL: `LOCATE(sub, s)`.**',
    ] },
    { kind: 'code', sql: "-- Strip formatting from phone numbers\nSELECT phone,\n       REPLACE(REPLACE(REPLACE(REPLACE(phone, '-', ''), '.', ''), ' ', ''), '(', '') AS digits\nFROM contacts\nWHERE phone IS NOT NULL;", title: 'Nested REPLACE to normalize phones' },
    { kind: 'paragraph', text: 'Nesting `REPLACE` calls strips several characters in sequence — a common (if verbose) cleaning pattern. Each `REPLACE` removes one kind of separator.' },

    { kind: 'heading', text: 'A practical extraction: the email domain' },
    { kind: 'paragraph', text: 'Combining functions is where the power shows. To pull the domain out of an email, find the `@`, then take everything after it:' },
    { kind: 'code', sql: "SELECT LOWER(email) AS email,\n       SUBSTR(LOWER(email), INSTR(email, '@') + 1) AS domain\nFROM contacts;", title: 'Extract the domain after @' },
    { kind: 'paragraph', text: '`INSTR(email, \'@\')` finds the `@` position; `+ 1` moves just past it; `SUBSTR(..., pos)` with no length returns the rest of the string. Nesting simple functions solves a real problem.' },

    { kind: 'heading', text: 'Handling NULLs in text: COALESCE' },
    { kind: 'paragraph', text: 'Radia has no phone (`NULL`). Concatenating with NULL yields NULL, which can wreck a display string. `COALESCE(x, fallback)` substitutes a default when a value is missing.' },
    { kind: 'code', sql: "SELECT full_name,\n       COALESCE(phone, 'no phone on file') AS phone\nFROM contacts;", title: 'Replace NULL with a friendly default' },

    { kind: 'heading', text: 'Performance note' },
    { kind: 'paragraph', text: 'Wrapping a column in a function inside `WHERE` (e.g. `WHERE LOWER(email) = \'ada@example.com\'`) usually prevents the database from using an index on that column, forcing a full scan. For big tables, store data pre-normalized (e.g. always lowercase emails on insert) so you can compare the raw column directly.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Normalizing case and whitespace before matching or deduplicating.',
      'Extracting components: domains from emails, area codes from phones, initials from names.',
      'Building human-readable labels and export strings.',
      'Cleaning imported data — the entire premise of the Data Cleaning capstone.',
    ] },
  ],

  playground: {
    schemaId: 'contacts',
    seedSql: SEED,
    tables: TABLES,
    starterQuery: `-- Clean names and extract email domains
SELECT TRIM(full_name) AS name,
       LOWER(email) AS email,
       SUBSTR(LOWER(email), INSTR(email, '@') + 1) AS domain
FROM contacts
ORDER BY name;`,
    solution: `SELECT UPPER(SUBSTR(TRIM(full_name), 1, 1)) ||
       LOWER(SUBSTR(TRIM(full_name), 2)) AS tidy_name,
       COALESCE(phone, 'n/a') AS phone
FROM contacts
ORDER BY tidy_name;`,
  },

  exercises: [
    {
      id: 'str-e1', difficulty: 'easy',
      objective: 'Show every email in lowercase, aliased `email`.',
      starter: 'SELECT email FROM contacts;',
      hints: ['Use the LOWER function.', '`LOWER(email) AS email`.'],
      solution: 'SELECT LOWER(email) AS email\nFROM contacts;',
      explanation: 'LOWER normalizes case so addresses can be compared consistently.',
    },
    {
      id: 'str-e2', difficulty: 'easy',
      objective: 'Show each `full_name` with leading/trailing spaces removed, aliased `name`.',
      starter: 'SELECT full_name FROM contacts;',
      hints: ['TRIM removes surrounding whitespace.', '`TRIM(full_name) AS name`.'],
      solution: 'SELECT TRIM(full_name) AS name\nFROM contacts;',
      explanation: 'TRIM strips the stray leading/trailing spaces present in several names.',
    },
    {
      id: 'str-m1', difficulty: 'medium',
      objective: "Extract the email **domain** (the part after '@') in lowercase. Show `email` and `domain`.",
      starter: 'SELECT email FROM contacts;',
      hints: ["Find the @ with `INSTR(email, '@')`.", 'Take everything after it: `SUBSTR(email, INSTR(email,\'@\') + 1)`.', 'Wrap the result in LOWER.'],
      solution: "SELECT LOWER(email) AS email,\n       LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain\nFROM contacts;",
      explanation: 'INSTR locates the @, +1 skips past it, and SUBSTR with no length returns the remainder — the domain.',
    },
    {
      id: 'str-m2', difficulty: 'medium',
      objective: "Produce a `phone_digits` column with all of `-`, `.`, spaces, `(` and `)` removed, for rows that have a phone.",
      starter: 'SELECT phone FROM contacts WHERE phone IS NOT NULL;',
      hints: ['Nest REPLACE calls, one per character to strip.', "REPLACE(phone, '-', '') removes hyphens; wrap further REPLACEs around it.", 'Filter out NULL phones with WHERE.'],
      solution: "SELECT phone,\n       REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(phone,'-',''),'.',''),' ',''),'(',''),')','') AS phone_digits\nFROM contacts\nWHERE phone IS NOT NULL;",
      explanation: 'Each nested REPLACE removes one separator; layering them leaves only digits (and the leading + where present).',
    },
    {
      id: 'str-h1', difficulty: 'hard',
      objective: "Convert each trimmed `full_name` to proper 'Title case' for the **first word only** (capitalize first letter, lowercase the rest). Alias `tidy`.",
      starter: 'SELECT TRIM(full_name) AS name FROM contacts;',
      hints: ['First letter: `UPPER(SUBSTR(TRIM(full_name),1,1))`.', 'Rest of the string: `LOWER(SUBSTR(TRIM(full_name),2))`.', 'Concatenate the two pieces with `||`.'],
      solution: "SELECT UPPER(SUBSTR(TRIM(full_name),1,1)) || LOWER(SUBSTR(TRIM(full_name),2)) AS tidy\nFROM contacts;",
      explanation: 'Splitting the trimmed name into its first character and remainder, uppercasing the former and lowercasing the latter, then concatenating, produces a capitalized first token.',
    },
    {
      id: 'str-h2', difficulty: 'hard',
      objective: "Build a `card` column reading like 'Ada Lovelace — ada@example.com (no phone)' when phone is missing, or with the phone when present. Trim names, lowercase emails, and use COALESCE for the phone.",
      starter: 'SELECT full_name, email, phone FROM contacts;',
      hints: ['Assemble with `||`: trimmed name, a separator, lowercased email, then the phone in parentheses.', "Use COALESCE(phone, 'no phone') for the missing case.", 'Watch spacing inside your literals.'],
      solution: "SELECT TRIM(full_name) || ' — ' || LOWER(email) || ' (' || COALESCE(phone, 'no phone') || ')' AS card\nFROM contacts\nORDER BY card;",
      explanation: 'Concatenation stitches cleaned pieces into one display string; COALESCE guarantees the phone segment is never NULL, which would otherwise null the entire concatenation.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'str-q1', question: 'What does TRIM do?', options: ['Shortens to N characters', 'Removes leading and trailing whitespace', 'Uppercases text', 'Splits on spaces'], correctIndex: 1, explanation: 'TRIM strips surrounding whitespace; LTRIM/RTRIM do one side only.' },
      { id: 'str-q2', question: 'In SQLite, how do you concatenate two strings?', options: ['`s1 + s2`', '`s1 || s2`', '`CONCAT(s1, s2)` only', '`s1 & s2`'], correctIndex: 1, explanation: 'SQLite (and Postgres) use `||`. MySQL uses CONCAT() instead, since `||` means OR there by default.' },
      { id: 'str-q3', question: 'SUBSTR positions are numbered starting at…', options: ['0', '1', '-1', 'Depends'], correctIndex: 1, explanation: 'SQL string positions are 1-based: the first character is position 1.' },
      { id: 'str-q4', question: 'What does `INSTR(email, \'@\')` return?', options: ['The domain', 'The position of the first @', 'The @ character', 'TRUE/FALSE'], correctIndex: 1, explanation: 'INSTR returns the 1-based position of the first occurrence, or 0 if not found.' },
      { id: 'str-q5', question: 'Concatenating a value with NULL produces…', options: ['The value unchanged', 'An empty string', 'NULL', 'An error'], correctIndex: 2, explanation: 'NULL propagates through concatenation, so the whole result becomes NULL — use COALESCE to guard against it.' },
      { id: 'str-q6', question: 'Why avoid `WHERE LOWER(col) = ...` on large tables?', options: ['It is invalid SQL', 'It can prevent using an index, forcing a full scan', 'It changes the data', 'It is always fastest'], correctIndex: 1, explanation: 'Wrapping a column in a function usually disables index use on it, so large tables get scanned in full.' },
    ],
    challenges: [
      { id: 'str-c1', prompt: 'Return each contact\u2019s trimmed name (`name`) and lowercased email (`email`).', solution: 'SELECT TRIM(full_name) AS name, LOWER(email) AS email FROM contacts;', hint: 'TRIM the name, LOWER the email.' },
      { id: 'str-c2', prompt: "Return `email` and its `domain` (lowercased text after the @).", solution: "SELECT LOWER(email) AS email, LOWER(SUBSTR(email, INSTR(email,'@')+1)) AS domain FROM contacts;", hint: 'INSTR to find @, SUBSTR from just after it, LOWER the whole thing.' },
    ],
  },

  summary: {
    takeaways: [
      'String functions transform text in-query without altering stored data.',
      '`UPPER`/`LOWER` normalize case; `TRIM` removes surrounding whitespace.',
      '`||` concatenates in SQLite (MySQL uses `CONCAT`); `LENGTH` counts characters.',
      '`SUBSTR` (1-based) extracts pieces; `INSTR` locates a substring.',
      '`REPLACE` swaps substrings; `COALESCE` guards against NULL in text.',
    ],
    cheatSheet: [
      { syntax: 'UPPER(s) / LOWER(s)', meaning: 'Change case.' },
      { syntax: 'TRIM(s)', meaning: 'Remove surrounding whitespace (LTRIM/RTRIM for one side).' },
      { syntax: 's1 || s2', meaning: 'Concatenate (MySQL: CONCAT(s1, s2)).' },
      { syntax: 'LENGTH(s)', meaning: 'Character count.' },
      { syntax: 'SUBSTR(s, start, len)', meaning: 'Extract substring; positions are 1-based.' },
      { syntax: "INSTR(s, sub)", meaning: 'Position of first match, or 0 (MySQL: LOCATE).' },
      { syntax: 'REPLACE(s, a, b)', meaning: 'Replace all occurrences of a with b.' },
      { syntax: "COALESCE(x, 'default')", meaning: 'Use a fallback when x is NULL.' },
    ],
    mistakes: [
      'Assuming `||` works in MySQL — it means OR there; use CONCAT.',
      'Treating SUBSTR positions as 0-based (they start at 1).',
      'Forgetting that concatenating with NULL yields NULL.',
      'Filtering with a function-wrapped column on big tables, disabling indexes.',
    ],
    bestPractices: [
      'Normalize case and whitespace before comparing or deduplicating.',
      'Compose small functions (INSTR + SUBSTR) to extract structured parts.',
      'Guard concatenations and displays with COALESCE for missing values.',
      'Prefer storing pre-normalized text so queries can compare raw columns (and use indexes).',
    ],
  },
};
