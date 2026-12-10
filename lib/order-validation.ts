import { isSlug } from "./catalog";

/**
 * What the browser may send to place an order: product slugs and quantities.
 * Nothing else: names and prices always come from our own database, so a
 * tampered request can't change what something costs.
 */

export const MAX_QUANTITY = 20;
export const MAX_LINES = 30;

export type CartLine = { slug: string; quantity: number };

export type ParsedCart = { ok: true; value: CartLine[] } | { ok: false; error: string };

const fail = (error: string): ParsedCart => ({ ok: false, error });

/**
 * Checks `{ items: [{ slug, quantity }] }`. Repeated slugs are merged into one
 * line. Unknown extra fields (like a price) are ignored.
 */
export function parseCart(body: unknown): ParsedCart {
  if (typeof body !== "object" || body === null || !Array.isArray((body as { items?: unknown }).items)) {
    return fail("Send the cart as { items: [{ slug, quantity }] }.");
  }
  const raw = (body as { items: unknown[] }).items;
  if (raw.length === 0) return fail("Your cart is empty.");
  if (raw.length > MAX_LINES) return fail(`A cart can hold at most ${MAX_LINES} lines.`);

  const merged = new Map<string, number>();
  for (const entry of raw) {
    if (typeof entry !== "object" || entry === null) return fail("Each cart line needs a slug and a quantity.");
    const { slug, quantity } = entry as { slug?: unknown; quantity?: unknown };
    if (typeof slug !== "string" || !isSlug(slug)) return fail("A cart line has an invalid product.");
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return fail(`Quantities must be whole numbers from 1 to ${MAX_QUANTITY}.`);
    }
    const total = (merged.get(slug) ?? 0) + quantity;
    if (total > MAX_QUANTITY) return fail(`You can order at most ${MAX_QUANTITY} of one product.`);
    merged.set(slug, total);
  }
  return { ok: true, value: [...merged].map(([slug, quantity]) => ({ slug, quantity })) };
}
