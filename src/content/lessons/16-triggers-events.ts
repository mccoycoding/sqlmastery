import type { Lesson } from '../../types/lesson';

/**
 * Module 16 — Triggers and Events (MySQL walkthrough).
 * MySQL server features SQLite can't run, so this uses the read-only
 * walkthrough with authored expected effects.
 */

const PLACEHOLDER = {
  schemaId: 'noop',
  seedSql: 'CREATE TABLE noop (x INTEGER);',
  tables: [],
  starterQuery: '',
};

export const triggersEventsLesson: Lesson = {
  slug: 'triggers-events',

  content: [
    { kind: 'paragraph', text: 'A **trigger** is SQL that runs **automatically** in response to a change on a table — an `INSERT`, `UPDATE`, or `DELETE`. An **event** is SQL that runs automatically **on a schedule**, like a cron job inside the database. Together they let the database react on its own: keeping audit logs, maintaining derived values, enforcing rules, or running periodic maintenance — without any application code.' },

    { kind: 'callout', tone: 'info', title: 'Why this is a walkthrough', text: 'Triggers and events are **MySQL server features** that the in-browser SQLite engine can\u2019t run. This lesson shows real MySQL with the effect each statement has (e.g. "a row appears in the audit table"). Try them in your own MySQL to watch them fire.' },

    { kind: 'heading', text: 'Triggers: reacting to data changes' },
    { kind: 'paragraph', text: 'A trigger is bound to one table and one event type, and fires **before** or **after** that event, **for each row** affected. The classic use is an audit trail: whenever a row changes, automatically record who/what/when in a log table.' },
    { kind: 'list', ordered: false, items: [
      '**Timing** — `BEFORE` (can modify the row being written) or `AFTER` (react once the change is done).',
      '**Event** — `INSERT`, `UPDATE`, or `DELETE`.',
      '**NEW** — a reference to the incoming row values (for INSERT/UPDATE).',
      '**OLD** — a reference to the previous row values (for UPDATE/DELETE).',
    ] },

    { kind: 'heading', text: 'BEFORE vs AFTER' },
    { kind: 'list', ordered: false, items: [
      'Use **BEFORE** to validate or adjust data as it is written — e.g. force an email to lowercase, or reject an invalid value by raising an error. You can change `NEW.column` here.',
      'Use **AFTER** to react to a completed change — e.g. write an audit record, update a running total in another table. The write has already happened; you cannot change it.',
    ] },
    { kind: 'callout', tone: 'warning', title: 'Triggers are invisible magic — use them judiciously', text: 'Because triggers fire automatically and silently, heavy or surprising trigger logic can make a simple `INSERT` slow or produce side effects that are hard to trace. Keep triggers small and predictable, and document them — the person debugging a mysterious extra row will thank you.' },

    { kind: 'heading', text: 'Events: scheduled SQL' },
    { kind: 'paragraph', text: 'An event runs SQL on a schedule the server manages. You can run something once at a future time, or repeatedly at an interval (every hour, every day). Events require the **event scheduler** to be turned on.' },
    { kind: 'code', sql: "-- The scheduler must be enabled for events to run\nSET GLOBAL event_scheduler = ON;", title: 'Enabling the event scheduler' },

    { kind: 'heading', text: 'Managing triggers and events' },
    { kind: 'list', ordered: false, items: [
      '`SHOW TRIGGERS;` — list triggers in the current database.',
      '`DROP TRIGGER IF EXISTS name;` — remove a trigger.',
      '`SHOW EVENTS;` — list scheduled events.',
      '`DROP EVENT IF EXISTS name;` — remove an event.',
    ] },

    { kind: 'heading', text: 'When to use them (and when not to)' },
    { kind: 'paragraph', text: 'Triggers and events are excellent for database-level concerns that must happen no matter which application touches the data: audit logging, maintaining denormalized totals, timestamping, cleanup jobs. They are a poor fit for complex business workflows, anything needing external calls, or logic that should be visible and testable in your app. The guiding question: "must this happen for *every* change regardless of the caller?" If yes, a trigger fits; if it is app-specific logic, keep it in the app.' },

    { kind: 'heading', text: 'Real-world uses' },
    { kind: 'list', ordered: false, items: [
      'Audit trails — log every change to sensitive tables automatically.',
      'Maintaining derived data — keep a `total` column or summary table in sync.',
      'Timestamping — set `created_at`/`updated_at` on write.',
      'Scheduled maintenance — nightly archiving, cache refreshes, expiring old rows (events).',
    ] },
  ],

  walkthrough: [
    {
      title: 'An AFTER INSERT trigger for audit logging',
      sql: "CREATE TABLE audit_log (\n  id INT PRIMARY KEY AUTO_INCREMENT,\n  film_title VARCHAR(200),\n  action VARCHAR(20),\n  logged_at DATETIME\n);\n\nDELIMITER $$\nCREATE TRIGGER after_film_insert\nAFTER INSERT ON films\nFOR EACH ROW\nBEGIN\n  INSERT INTO audit_log (film_title, action, logged_at)\n  VALUES (NEW.title, 'INSERT', NOW());\nEND$$\nDELIMITER ;",
      explanation: 'This trigger fires after every new film is inserted. `NEW.title` refers to the just-inserted row\u2019s title. Each insert now automatically records an audit entry — no application code involved.',
      effect: "Now `INSERT INTO films (...) VALUES ('New Movie', ...)` automatically adds a matching row to `audit_log` recording the title, 'INSERT', and the timestamp.",
    },
    {
      title: 'A BEFORE INSERT trigger to clean data',
      sql: "DELIMITER $$\nCREATE TRIGGER before_contact_insert\nBEFORE INSERT ON contacts\nFOR EACH ROW\nBEGIN\n  SET NEW.email = LOWER(TRIM(NEW.email));\nEND$$\nDELIMITER ;",
      explanation: 'A BEFORE trigger can modify the incoming row via `NEW.column`. Here every inserted email is normalized to lowercase and trimmed *before* it is stored — enforcing data hygiene at the database level.',
      effect: "Inserting an email like '  ADA@Example.com ' actually stores 'ada@example.com'. The cleaning happens automatically for every insert, whatever the source.",
    },
    {
      title: 'An AFTER UPDATE trigger using OLD and NEW',
      sql: "DELIMITER $$\nCREATE TRIGGER after_rating_change\nAFTER UPDATE ON films\nFOR EACH ROW\nBEGIN\n  IF NEW.rating <> OLD.rating THEN\n    INSERT INTO audit_log (film_title, action, logged_at)\n    VALUES (NEW.title, CONCAT('rating ', OLD.rating, ' -> ', NEW.rating), NOW());\n  END IF;\nEND$$\nDELIMITER ;",
      explanation: '`OLD` holds the pre-update values, `NEW` the post-update ones. The trigger logs an entry only when the rating actually changed, capturing both the old and new values in the audit action.',
      effect: "Updating a film\u2019s rating from 8.0 to 8.3 writes an audit row reading 'rating 8.0 -> 8.3'. Updating other columns leaves the log untouched.",
    },
    {
      title: 'A scheduled event',
      sql: "SET GLOBAL event_scheduler = ON;\n\nDELIMITER $$\nCREATE EVENT nightly_cleanup\nON SCHEDULE EVERY 1 DAY\nDO\nBEGIN\n  DELETE FROM audit_log\n  WHERE logged_at < NOW() - INTERVAL 30 DAY;\nEND$$\nDELIMITER ;",
      explanation: 'This event runs once a day and deletes audit entries older than 30 days — a self-maintaining cleanup job living entirely in the database. The scheduler must be ON for it to fire.',
      effect: 'Every day, audit_log rows older than 30 days are automatically removed, keeping the table from growing without bound — no external cron needed.',
    },
  ],

  playground: PLACEHOLDER,

  exercises: [
    {
      id: 'trg-e1', difficulty: 'easy',
      objective: 'Write an AFTER INSERT trigger `after_order_insert` on an `orders` table that inserts a row into `order_log(order_id, logged_at)` recording NEW.id and NOW().',
      starter: "DELIMITER $$\nCREATE TRIGGER after_order_insert\nAFTER INSERT ON orders\nFOR EACH ROW\nBEGIN\n  -- log the new order\nEND$$\nDELIMITER ;",
      hints: ['Use NEW.id to reference the inserted order.', 'INSERT INTO order_log (order_id, logged_at) VALUES (NEW.id, NOW());'],
      solution: "DELIMITER $$\nCREATE TRIGGER after_order_insert\nAFTER INSERT ON orders\nFOR EACH ROW\nBEGIN\n  INSERT INTO order_log (order_id, logged_at)\n  VALUES (NEW.id, NOW());\nEND$$\nDELIMITER ;",
      explanation: 'The AFTER INSERT trigger fires per inserted row; NEW.id gives the new order\u2019s id, which is logged with a timestamp.',
    },
    {
      id: 'trg-e2', difficulty: 'easy',
      objective: 'Write a BEFORE INSERT trigger `before_user_insert` on `users` that lowercases NEW.username before it is stored.',
      starter: "DELIMITER $$\nCREATE TRIGGER before_user_insert\nBEFORE INSERT ON users\nFOR EACH ROW\nBEGIN\n  -- normalize the username\nEND$$\nDELIMITER ;",
      hints: ['A BEFORE trigger can assign to NEW.column.', 'SET NEW.username = LOWER(NEW.username);'],
      solution: "DELIMITER $$\nCREATE TRIGGER before_user_insert\nBEFORE INSERT ON users\nFOR EACH ROW\nBEGIN\n  SET NEW.username = LOWER(NEW.username);\nEND$$\nDELIMITER ;",
      explanation: 'BEFORE triggers modify the incoming row; assigning to NEW.username changes what actually gets stored.',
    },
    {
      id: 'trg-m1', difficulty: 'medium',
      objective: 'Write an AFTER DELETE trigger `after_film_delete` on `films` that records the deleted film\u2019s title into `audit_log(film_title, action, logged_at)` with action \'DELETE\'.',
      starter: "DELIMITER $$\nCREATE TRIGGER after_film_delete\nAFTER DELETE ON films\nFOR EACH ROW\nBEGIN\n  -- log the deletion\nEND$$\nDELIMITER ;",
      hints: ['On DELETE, use OLD (the row that was removed), not NEW.', "INSERT INTO audit_log VALUES using OLD.title and 'DELETE'."],
      solution: "DELIMITER $$\nCREATE TRIGGER after_film_delete\nAFTER DELETE ON films\nFOR EACH ROW\nBEGIN\n  INSERT INTO audit_log (film_title, action, logged_at)\n  VALUES (OLD.title, 'DELETE', NOW());\nEND$$\nDELIMITER ;",
      explanation: 'DELETE triggers expose OLD (the removed row) but not NEW; OLD.title captures what was deleted for the audit record.',
    },
    {
      id: 'trg-m2', difficulty: 'medium',
      objective: 'Write an AFTER UPDATE trigger `after_price_change` on `products` that logs into `price_log(product_id, old_price, new_price, changed_at)` only when the price actually changed.',
      starter: "DELIMITER $$\nCREATE TRIGGER after_price_change\nAFTER UPDATE ON products\nFOR EACH ROW\nBEGIN\n  -- log only if price changed\nEND$$\nDELIMITER ;",
      hints: ['Guard with `IF NEW.price <> OLD.price THEN … END IF;`.', 'Insert OLD.price and NEW.price into the log.'],
      solution: "DELIMITER $$\nCREATE TRIGGER after_price_change\nAFTER UPDATE ON products\nFOR EACH ROW\nBEGIN\n  IF NEW.price <> OLD.price THEN\n    INSERT INTO price_log (product_id, old_price, new_price, changed_at)\n    VALUES (NEW.id, OLD.price, NEW.price, NOW());\n  END IF;\nEND$$\nDELIMITER ;",
      explanation: 'Comparing NEW.price with OLD.price ensures the log only records genuine price changes, capturing both values.',
    },
    {
      id: 'trg-h1', difficulty: 'hard',
      objective: 'Write an AFTER INSERT trigger `bump_order_count` on `orders` that increments a `total_orders` counter in a `customer_stats` table for the order\u2019s customer_id.',
      starter: "DELIMITER $$\nCREATE TRIGGER bump_order_count\nAFTER INSERT ON orders\nFOR EACH ROW\nBEGIN\n  -- increment the customer's order count\nEND$$\nDELIMITER ;",
      hints: ['Use an UPDATE against customer_stats.', 'SET total_orders = total_orders + 1 WHERE customer_id = NEW.customer_id.'],
      solution: "DELIMITER $$\nCREATE TRIGGER bump_order_count\nAFTER INSERT ON orders\nFOR EACH ROW\nBEGIN\n  UPDATE customer_stats\n  SET total_orders = total_orders + 1\n  WHERE customer_id = NEW.customer_id;\nEND$$\nDELIMITER ;",
      explanation: 'The trigger maintains a denormalized counter: each new order increments its customer\u2019s running total, keeping the summary table in sync automatically.',
    },
    {
      id: 'trg-h2', difficulty: 'hard',
      objective: 'Write a scheduled event `archive_old_orders` that runs every 1 week and moves orders older than 1 year from `orders` into `orders_archive` (insert then delete).',
      starter: "SET GLOBAL event_scheduler = ON;\n\nDELIMITER $$\nCREATE EVENT archive_old_orders\nON SCHEDULE EVERY 1 WEEK\nDO\nBEGIN\n  -- archive then remove old orders\nEND$$\nDELIMITER ;",
      hints: ['First INSERT INTO orders_archive SELECT … FROM orders WHERE order_date < NOW() - INTERVAL 1 YEAR.', 'Then DELETE the same rows from orders.', 'Both statements go in the event body.'],
      solution: "SET GLOBAL event_scheduler = ON;\n\nDELIMITER $$\nCREATE EVENT archive_old_orders\nON SCHEDULE EVERY 1 WEEK\nDO\nBEGIN\n  INSERT INTO orders_archive\n  SELECT * FROM orders WHERE order_date < NOW() - INTERVAL 1 YEAR;\n\n  DELETE FROM orders WHERE order_date < NOW() - INTERVAL 1 YEAR;\nEND$$\nDELIMITER ;",
      explanation: 'The weekly event copies year-old orders into the archive table, then deletes them from the live table — a self-running retention policy in two steps.',
    },
  ],

  quiz: {
    mcqs: [
      { id: 'trg-q1', question: 'What is a trigger?', options: ['A scheduled job', 'SQL that runs automatically on INSERT/UPDATE/DELETE', 'A stored query', 'A type of index'], correctIndex: 1, explanation: 'A trigger fires automatically in response to a data-change event on a table.' },
      { id: 'trg-q2', question: 'What does `NEW` refer to in a trigger?', options: ['The previous row values', 'The incoming/updated row values', 'A new table', 'The next row'], correctIndex: 1, explanation: 'NEW references the incoming row (available for INSERT and UPDATE).' },
      { id: 'trg-q3', question: 'When can you modify the row being written?', options: ['In an AFTER trigger', 'In a BEFORE trigger via NEW.column', 'Never', 'Only in events'], correctIndex: 1, explanation: 'BEFORE triggers can change NEW.column before the row is stored; AFTER triggers cannot.' },
      { id: 'trg-q4', question: 'What does `OLD` provide?', options: ['The incoming values', 'The previous row values (UPDATE/DELETE)', 'A backup table', 'Nothing'], correctIndex: 1, explanation: 'OLD holds the pre-change values, available for UPDATE and DELETE.' },
      { id: 'trg-q5', question: 'What is a MySQL event?', options: ['A trigger', 'SQL that runs on a schedule', 'A log entry', 'A user action'], correctIndex: 1, explanation: 'An event is scheduled SQL — like an in-database cron job — managed by the event scheduler.' },
      { id: 'trg-q6', question: 'What must be true for events to run?', options: ['Nothing special', 'The event scheduler must be ON', 'A trigger must exist', 'The table must be empty'], correctIndex: 1, explanation: 'Events only fire when the event scheduler is enabled (SET GLOBAL event_scheduler = ON).' },
    ],
    challenges: [
      { id: 'trg-c1', prompt: "Write a BEFORE INSERT trigger `stamp_created` on `posts` that sets NEW.created_at to NOW() when it is NULL.", solution: "DELIMITER $$\nCREATE TRIGGER stamp_created\nBEFORE INSERT ON posts\nFOR EACH ROW\nBEGIN\n  IF NEW.created_at IS NULL THEN\n    SET NEW.created_at = NOW();\n  END IF;\nEND$$\nDELIMITER ;", hint: 'BEFORE INSERT, guard with IF NEW.created_at IS NULL THEN SET …' },
      { id: 'trg-c2', prompt: 'Write a daily event `purge_temp` that deletes rows from `temp_data` older than 7 days.', solution: "SET GLOBAL event_scheduler = ON;\n\nDELIMITER $$\nCREATE EVENT purge_temp\nON SCHEDULE EVERY 1 DAY\nDO\n  DELETE FROM temp_data WHERE created_at < NOW() - INTERVAL 7 DAY$$\nDELIMITER ;", hint: 'EVERY 1 DAY, DO a DELETE with an INTERVAL 7 DAY cutoff.' },
    ],
  },

  summary: {
    takeaways: [
      'A trigger runs automatically on a table\u2019s INSERT/UPDATE/DELETE.',
      '`BEFORE` triggers can modify the incoming row (`NEW`); `AFTER` triggers react to the done change.',
      '`NEW` = incoming values, `OLD` = previous values.',
      'An event runs SQL on a schedule; the event scheduler must be enabled.',
      'Use them for database-level concerns (audit, derived data, cleanup), not app-specific workflows.',
    ],
    cheatSheet: [
      { syntax: 'CREATE TRIGGER t BEFORE INSERT ON tbl FOR EACH ROW …', meaning: 'Fire before each insert.' },
      { syntax: 'NEW.col / OLD.col', meaning: 'Incoming / previous row values.' },
      { syntax: 'AFTER UPDATE / AFTER DELETE', meaning: 'React to completed changes.' },
      { syntax: 'SET GLOBAL event_scheduler = ON', meaning: 'Enable scheduled events.' },
      { syntax: 'CREATE EVENT e ON SCHEDULE EVERY 1 DAY DO …', meaning: 'Run SQL on a schedule.' },
      { syntax: 'SHOW TRIGGERS; / SHOW EVENTS;', meaning: 'List triggers / events.' },
    ],
    mistakes: [
      'Trying to modify NEW in an AFTER trigger — only BEFORE can change the row.',
      'Using OLD in an INSERT trigger or NEW in a DELETE trigger (they don\u2019t exist there).',
      'Forgetting to enable the event scheduler, so events silently never run.',
      'Overloading triggers with heavy logic, making simple writes slow and side effects hard to trace.',
    ],
    bestPractices: [
      'Keep triggers small, fast, and well-documented — they run invisibly.',
      'Use BEFORE for validation/normalization, AFTER for logging/derived updates.',
      'Reserve triggers/events for concerns that must apply to every change regardless of caller.',
      'Name triggers and events clearly and `DROP … IF EXISTS` before recreating.',
    ],
  },
};
