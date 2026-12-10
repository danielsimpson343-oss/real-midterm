import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { orderItems, orders, products } from "../drizzle/schema";
import type { Database } from "./db";
import type { CartLine } from "./order-validation";

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type OrderWithItems = Order & { items: OrderItem[] };

export type PlaceResult = { ok: true; order: OrderWithItems } | { ok: false; unknownSlugs: string[] };

/**
 * Places and reads orders. Every read is scoped to the owner's user id, so one
 * person can never see another's order: for them it doesn't exist (null).
 */
export function createOrderService(db: Database) {
  async function withItems(list: Order[]): Promise<OrderWithItems[]> {
    if (!list.length) return [];
    const lines = await db
      .select()
      .from(orderItems)
      .where(
        inArray(
          orderItems.orderId,
          list.map((o) => o.id),
        ),
      )
      .orderBy(asc(orderItems.id));
    return list.map((o) => ({ ...o, items: lines.filter((l) => l.orderId === o.id) }));
  }

  return {
    /**
     * Prices the cart from the products table and saves the order and its
     * lines in one transaction: either all of it is saved or none of it.
     */
    async place(userId: number, cart: CartLine[]): Promise<PlaceResult> {
      const slugs = cart.map((l) => l.slug);
      const found = await db.select().from(products).where(inArray(products.slug, slugs));
      const bySlug = new Map(found.map((p) => [p.slug, p]));
      const unknownSlugs = slugs.filter((s) => !bySlug.has(s));
      if (unknownSlugs.length) return { ok: false, unknownSlugs };

      const lines = cart.map(({ slug, quantity }) => {
        const p = bySlug.get(slug)!;
        return { productId: p.id, slug, name: p.name, priceCents: p.priceCents, quantity };
      });
      const totalCents = lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);

      const order = await db.transaction(async (tx) => {
        const [created] = await tx.insert(orders).values({ userId, totalCents }).returning();
        const items = await tx
          .insert(orderItems)
          .values(lines.map((l) => ({ ...l, orderId: created.id })))
          .returning();
        return { ...created, items };
      });
      return { ok: true, order };
    },

    async list(userId: number): Promise<OrderWithItems[]> {
      const list = await db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt), desc(orders.id));
      return withItems(list);
    },

    async get(userId: number, id: number): Promise<OrderWithItems | null> {
      const [order] = await db
        .select()
        .from(orders)
        .where(and(eq(orders.id, id), eq(orders.userId, userId)));
      return order ? (await withItems([order]))[0] : null;
    },
  };
}

export type OrderService = ReturnType<typeof createOrderService>;
