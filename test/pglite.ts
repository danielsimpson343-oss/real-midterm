import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../drizzle/schema";
import type { Database } from "../lib/db";

const SCHEMA_SQL = readFileSync(path.join(process.cwd(), "db", "001_initial_schema.sql"), "utf8");

/**
 * A fresh in-memory Postgres loaded with db/001_initial_schema.sql, so tests
 * run against the real tables, constraints and foreign keys.
 */
export async function createTestDatabase() {
  const client = new PGlite();
  await client.exec(SCHEMA_SQL);
  const database = drizzle({ client, schema }) as unknown as Database;

  async function addUser(email: string) {
    const [user] = await database
      .insert(schema.users)
      .values({ name: email.split("@")[0], email })
      .returning({ id: schema.users.id });
    return user.id;
  }

  return { client, database, addUser, close: () => client.close() };
}
