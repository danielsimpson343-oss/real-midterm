import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "../drizzle/schema";

/**
 * The app's Drizzle client on Neon Postgres.
 *
 * Uses Neon's WebSocket Pool (not the HTTP driver) because Better Auth's
 * Drizzle adapter opens transactions, which the HTTP driver can't run. The
 * pool connects lazily on the first query, so `npm run build` works without
 * DATABASE_URL set.
 */
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const db = drizzle({ client: pool, schema });

export type Database = typeof db;
