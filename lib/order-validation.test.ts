import { describe, expect, it } from "vitest";
import { MAX_LINES, MAX_QUANTITY, parseCart } from "./order-validation";

const cart = (items: unknown) => parseCart({ items });

describe("parseCart", () => {
  it("accepts slugs with whole-number quantities", () => {
    expect(cart([{ slug: "growth-hair-oil", quantity: 2 }])).toEqual({
      ok: true,
      value: [{ slug: "growth-hair-oil", quantity: 2 }],
    });
  });

  it("merges repeated products into one line", () => {
    const result = cart([
      { slug: "shea-lip-balm", quantity: 1 },
      { slug: "growth-hair-oil", quantity: 1 },
      { slug: "shea-lip-balm", quantity: 3 },
    ]);
    expect(result).toEqual({
      ok: true,
      value: [
        { slug: "shea-lip-balm", quantity: 4 },
        { slug: "growth-hair-oil", quantity: 1 },
      ],
    });
  });

  it("ignores a price or name sent by the browser", () => {
    const result = cart([{ slug: "shea-lip-balm", quantity: 1, priceCents: 1, name: "Free stuff" }]);
    expect(result).toEqual({ ok: true, value: [{ slug: "shea-lip-balm", quantity: 1 }] });
  });

  it("refuses an empty cart or a body of the wrong shape", () => {
    expect(cart([])).toMatchObject({ ok: false, error: "Your cart is empty." });
    expect(parseCart(null).ok).toBe(false);
    expect(parseCart({ items: "lots" }).ok).toBe(false);
    expect(parseCart([{ slug: "shea-lip-balm", quantity: 1 }]).ok).toBe(false);
  });

  it("refuses quantities that aren't whole numbers from 1 to the limit", () => {
    for (const quantity of [0, -1, 1.5, MAX_QUANTITY + 1, "2", null, Number.NaN]) {
      expect(cart([{ slug: "shea-lip-balm", quantity }]).ok).toBe(false);
    }
    expect(cart([{ slug: "shea-lip-balm", quantity: MAX_QUANTITY }]).ok).toBe(true);
  });

  it("refuses going over the limit by repeating a product", () => {
    const result = cart([
      { slug: "shea-lip-balm", quantity: 15 },
      { slug: "shea-lip-balm", quantity: 6 },
    ]);
    expect(result).toMatchObject({ ok: false, error: `You can order at most ${MAX_QUANTITY} of one product.` });
  });

  it("refuses malformed slugs", () => {
    for (const slug of ["", "../etc", "Shea Lip Balm", 42, null]) {
      expect(cart([{ slug, quantity: 1 }]).ok).toBe(false);
    }
  });

  it("refuses carts with too many lines", () => {
    const lines = Array.from({ length: MAX_LINES + 1 }, (_, i) => ({ slug: `product-${i}`, quantity: 1 }));
    expect(cart(lines).ok).toBe(false);
  });
});
