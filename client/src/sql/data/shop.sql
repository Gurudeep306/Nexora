-- Shop
-- Customers, products and orders over three months, with a returned order and customers who never came back.
CREATE TABLE customer (
  customer_id integer PRIMARY KEY,
  name        text NOT NULL,
  city        text,
  joined      date NOT NULL
);
CREATE TABLE product (
  product_id integer PRIMARY KEY,
  name       text NOT NULL,
  category   text NOT NULL,
  price      numeric(8, 2) NOT NULL CHECK (price > 0)
);
CREATE TABLE orders (
  order_id    integer PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customer,
  ordered     date NOT NULL,
  status      text NOT NULL CHECK (status IN ('delivered', 'returned', 'pending'))
);
CREATE TABLE item (
  order_id   integer REFERENCES orders ON DELETE CASCADE,
  product_id integer REFERENCES product,
  qty        integer NOT NULL CHECK (qty > 0),
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO customer VALUES
  (1, 'Aman', 'Delhi', '2026-01-03'), (2, 'Bina', 'Pune', '2026-01-10'), (3, 'Charu', 'Delhi', '2026-02-01'),
  (4, 'Deep', NULL, '2026-02-14'), (5, 'Elsa', 'Chennai', '2026-03-05');
INSERT INTO product VALUES
  (1, 'Pen', 'Stationery', 20), (2, 'Notebook', 'Stationery', 60), (3, 'Lamp', 'Home', 750), (4, 'Mug', 'Home', 250), (5, 'Backpack', 'Travel', 1500);
INSERT INTO orders VALUES
  (1, 1, '2026-01-05', 'delivered'), (2, 2, '2026-01-12', 'delivered'), (3, 1, '2026-01-28', 'delivered'), (4, 3, '2026-02-03', 'returned'),
  (5, 2, '2026-02-15', 'delivered'), (6, 1, '2026-02-20', 'delivered'), (7, 4, '2026-03-01', 'pending'), (8, 2, '2026-03-18', 'delivered');
INSERT INTO item VALUES
  (1, 1, 10), (1, 2, 5), (2, 3, 1), (3, 5, 1), (4, 4, 2), (5, 2, 10), (5, 4, 1), (6, 3, 1), (7, 5, 1), (8, 1, 5), (8, 4, 2);
