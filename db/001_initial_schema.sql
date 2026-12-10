-- =============================================================================
-- 001_initial_schema.sql — the HYL capstone schema
-- =============================================================================
--
-- Run by hand against each environment's database (the Neon SQL editor, or
-- psql "$DATABASE_URL" -f db/001_initial_schema.sql). There is no migration
-- runner. Later changes go in 002_, 003_, and so on.
--
-- Safe to re-run: every statement is CREATE ... IF NOT EXISTS.
-- Mirrored table-for-table in drizzle/schema.ts.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- Better Auth core tables (better-auth 1.7.21). Column names are the
-- snake_case form of Better Auth's fields; it is configured with plural table
-- names and serial ids to match. Passwords live in accounts.password as a hash
-- written by Better Auth, never as plain text.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS users (
  id             serial      PRIMARY KEY,
  name           text        NOT NULL,
  email          text        NOT NULL,
  email_verified boolean     NOT NULL DEFAULT false,
  image          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (email);

CREATE TABLE IF NOT EXISTS sessions (
  id         serial      PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  token      text        NOT NULL,
  ip_address text,
  user_agent text,
  user_id    integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS sessions_token_key ON sessions (token);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS accounts (
  id                       serial      PRIMARY KEY,
  account_id               text        NOT NULL,
  provider_id              text        NOT NULL,
  user_id                  integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  access_token             text,
  refresh_token            text,
  id_token                 text,
  access_token_expires_at  timestamptz,
  refresh_token_expires_at timestamptz,
  scope                    text,
  password                 text,
  created_at               timestamptz NOT NULL DEFAULT now(),
  updated_at               timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS accounts_user_id_idx ON accounts (user_id);

CREATE TABLE IF NOT EXISTS verifications (
  id         serial      PRIMARY KEY,
  identifier text        NOT NULL,
  value      text        NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS verifications_identifier_idx ON verifications (identifier);

-- -----------------------------------------------------------------------------
-- My Shelf — the skin and hair products a person owns or uses.
-- Every row belongs to exactly one user; deleting the user deletes their shelf.
-- product_id optionally points at the shop product it was added from.
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS shelf_items (
  id         serial      PRIMARY KEY,
  user_id    integer     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text        NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  brand      text        CHECK (brand IS NULL OR length(brand) <= 80),
  category   text        NOT NULL CHECK (category IN ('skin', 'hair', 'body', 'makeup', 'fragrance', 'other')),
  notes      text        CHECK (notes IS NULL OR length(notes) <= 2000),
  rating     integer     CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  opened_on  date,
  product_id integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shelf_items_user_id_idx ON shelf_items (user_id);

COMMIT;
