/**
 * Drizzle mirror of the db/NNN_*.sql files. The SQL files are the source of
 * truth and are run by hand; this file only describes the tables to the app.
 *
 * The auth tables use Better Auth's own field names (better-auth 1.7.21). Its
 * Drizzle adapter looks fields up by property name at startup, so renaming one
 * takes sign-in down.
 */
import { boolean, date, index, integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => timestamptz("created_at").defaultNow().notNull();
const updatedAt = () =>
  timestamptz("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date());

export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("users_email_key").on(t.email)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: serial().primaryKey(),
    expiresAt: timestamptz("expires_at").notNull(),
    token: text().notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("sessions_token_key").on(t.token), index("sessions_user_id_idx").on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: serial().primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamptz("access_token_expires_at"),
    refreshTokenExpiresAt: timestamptz("refresh_token_expires_at"),
    scope: text(),
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: serial().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamptz("expires_at").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)],
);

/** HYL's own catalog (db/002_hyl_catalog.sql). Read-only in the app. */
export const products = pgTable(
  "products",
  {
    id: serial().primaryKey(),
    slug: text().notNull(),
    name: text().notNull(),
    brand: text().notNull(),
    category: text().notNull(),
    priceCents: integer("price_cents").notNull(),
    description: text().notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("products_slug_key").on(t.slug)],
);

export const shelfItems = pgTable(
  "shelf_items",
  {
    id: serial().primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text().notNull(),
    brand: text(),
    category: text().notNull(),
    notes: text(),
    rating: integer(),
    openedOn: date("opened_on", { mode: "string" }),
    productId: integer("product_id"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("shelf_items_user_id_idx").on(t.userId)],
);

/** A placed order (db/003_orders.sql). Always read through the owner's user id. */
export const orders = pgTable(
  "orders",
  {
    id: serial().primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text().notNull().default("placed"),
    totalCents: integer("total_cents").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("orders_user_id_idx").on(t.userId)],
);

/** One line of an order, with the product's name and price copied at checkout. */
export const orderItems = pgTable(
  "order_items",
  {
    id: serial().primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    slug: text().notNull(),
    name: text().notNull(),
    priceCents: integer("price_cents").notNull(),
    quantity: integer().notNull(),
  },
  (t) => [index("order_items_order_id_idx").on(t.orderId)],
);
