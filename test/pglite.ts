import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../drizzle/schema";
import type { Database } from "../lib/db";

const DB_DIR = path.join(process.cwd(), "db");
/** Every db/NNN_*.sql file, in order: the same scripts run by hand in Neon. */
const SQL_FILES = readdirSync(DB_DIR)
  .filter((f) => /^\d{3}_.*\.sql$/.test(f))
  .sort()
  .map((f) => readFileSync(path.join(DB_DIR, f), "utf8"));

/**
 * A fresh in-memory Postgres loaded with every db/*.sql script, so tests run
 * against the real tables, constraints, foreign keys and seeded catalog.
 */
export async function createTestDatabase() {
  const client = new PGlite();
  for (const sql of SQL_FILES) await client.exec(sql);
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
