/**
 * Shared normalized e-commerce dataset for JOINs (and reused by UNIONs).
 * Designed so join types produce *visibly different* results:
 *  - customer 5 (Erin) has NO orders  → shows up only in LEFT joins from customers
 *  - order 7 has customer_id 99 which doesn't exist → dangling FK for RIGHT/FULL demos
 *  - products span categories for grouping/among joins
 */
export const SHOP_SEED = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  signup_year INTEGER
);
INSERT INTO customers (id, name, city, signup_year) VALUES
  (1,'Ada','London',2020),
  (2,'Bao','Singapore',2021),
  (3,'Chloe','Paris',2019),
  (4,'Diego','Madrid',2022),
  (5,'Erin','Dublin',2023);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  price REAL
);
INSERT INTO products (id, name, category, price) VALUES
  (1,'Keyboard','Electronics',79.0),
  (2,'Mouse','Electronics',39.0),
  (3,'Desk Lamp','Home',49.0),
  (4,'Notebook','Stationery',12.0),
  (5,'Monitor','Electronics',229.0),
  (6,'Mug','Home',15.0);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  order_date TEXT,
  status TEXT
);
INSERT INTO orders (id, customer_id, order_date, status) VALUES
  (1,1,'2023-01-15','shipped'),
  (2,1,'2023-03-02','shipped'),
  (3,2,'2023-02-20','shipped'),
  (4,3,'2023-04-11','pending'),
  (5,4,'2023-05-05','cancelled'),
  (6,2,'2023-06-18','shipped'),
  (7,99,'2023-07-01','pending');

CREATE TABLE order_items (
  order_id INTEGER,
  product_id INTEGER,
  quantity INTEGER
);
INSERT INTO order_items (order_id, product_id, quantity) VALUES
  (1,1,1),(1,2,2),
  (2,5,1),
  (3,3,1),(3,6,4),
  (4,4,3),
  (5,2,1),
  (6,1,1),(6,5,2);
`.trim();

export const SHOP_TABLES = [
  { name: 'customers', columns: [
    { name: 'id', type: 'INTEGER', note: 'key' },
    { name: 'name', type: 'TEXT' },
    { name: 'city', type: 'TEXT' },
    { name: 'signup_year', type: 'INTEGER' },
  ]},
  { name: 'orders', columns: [
    { name: 'id', type: 'INTEGER', note: 'key' },
    { name: 'customer_id', type: 'INTEGER' },
    { name: 'order_date', type: 'TEXT' },
    { name: 'status', type: 'TEXT' },
  ]},
  { name: 'products', columns: [
    { name: 'id', type: 'INTEGER', note: 'key' },
    { name: 'name', type: 'TEXT' },
    { name: 'category', type: 'TEXT' },
    { name: 'price', type: 'REAL' },
  ]},
  { name: 'order_items', columns: [
    { name: 'order_id', type: 'INTEGER' },
    { name: 'product_id', type: 'INTEGER' },
    { name: 'quantity', type: 'INTEGER' },
  ]},
];
