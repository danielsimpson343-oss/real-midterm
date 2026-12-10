-- HYL · Orders
--
-- Run once in the Neon SQL Editor after 001 and 002. Safe to re-run: every
-- statement is IF NOT EXISTS.
--
-- An order belongs to one user (the Better Auth `users` table from 001).
-- Its lines copy each product's name and price at checkout, so an order keeps
-- showing what was paid even if a product's price changes later.
-- This is a demo store: placing an order takes no payment and ships nothing.

BEGIN;

CREATE TABLE IF NOT EXISTS orders (
  id          serial      PRIMARY KEY,
  user_id     integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  status      text        NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'cancelled')),
  total_cents integer     NOT NULL CHECK (total_cents > 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders (user_id);

CREATE TABLE IF NOT EXISTS order_items (
  id          serial  PRIMARY KEY,
  order_id    integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  -- The product it was, if it still exists; name and price are kept either way.
  product_id  integer REFERENCES products (id) ON DELETE SET NULL,
  slug        text    NOT NULL,
  name        text    NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents > 0),
  quantity    integer NOT NULL CHECK (quantity BETWEEN 1 AND 20)
);
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id);

COMMIT;
