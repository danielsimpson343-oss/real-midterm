import { and, desc, eq } from "drizzle-orm";
import { shelfItems } from "../drizzle/schema";
import type { Database } from "./db";
import type { ShelfInput } from "./shelf-validation";

export type ShelfItem = typeof shelfItems.$inferSelect;

/**
 * Reads and writes shelf items. Every query is scoped to the owner's user id,
 * so one person can never read, change or delete another person's item: for
 * them it simply doesn't exist (null / false).
 */
export function createShelfService(db: Database) {
  const owned = (userId: number, id: number) => and(eq(shelfItems.id, id), eq(shelfItems.userId, userId));

  return {
    async list(userId: number): Promise<ShelfItem[]> {
      return db
        .select()
        .from(shelfItems)
        .where(eq(shelfItems.userId, userId))
        .orderBy(desc(shelfItems.updatedAt), desc(shelfItems.id));
    },

    async get(userId: number, id: number): Promise<ShelfItem | null> {
      const [item] = await db.select().from(shelfItems).where(owned(userId, id));
      return item ?? null;
    },

    async create(userId: number, input: ShelfInput): Promise<ShelfItem> {
      const [item] = await db
        .insert(shelfItems)
        .values({ ...input, userId })
        .returning();
      return item;
    },

    async update(userId: number, id: number, changes: Partial<ShelfInput>): Promise<ShelfItem | null> {
      const [item] = await db
        .update(shelfItems)
        .set({ ...changes, updatedAt: new Date() })
        .where(owned(userId, id))
        .returning();
      return item ?? null;
    },

    async remove(userId: number, id: number): Promise<boolean> {
      const deleted = await db.delete(shelfItems).where(owned(userId, id)).returning({ id: shelfItems.id });
      return deleted.length > 0;
    },
  };
}

export type ShelfService = ReturnType<typeof createShelfService>;
