import { describe, expect, it } from "vitest";
import { isIsoDate, parseShelfInput, parseShelfPatch } from "./shelf-validation";

const valid = { name: "  Daily Moisturizer ", brand: "Glow", category: "skin", rating: 4, openedOn: "2026-11-01" };

describe("parseShelfInput", () => {
  it("accepts a full item and trims text", () => {
    const result = parseShelfInput({ ...valid, notes: "  good  ", productId: 12 });
    expect(result).toEqual({
      ok: true,
      value: {
        name: "Daily Moisturizer",
        brand: "Glow",
        category: "skin",
        notes: "good",
        rating: 4,
        openedOn: "2026-11-01",
        productId: 12,
      },
    });
  });

  it("turns empty optional fields into null", () => {
    const result = parseShelfInput({ name: "Shampoo", category: "hair", brand: "  ", notes: "", rating: "", openedOn: "" });
    expect(result.ok && result.value).toMatchObject({ brand: null, notes: null, rating: null, openedOn: null, productId: null });
  });

  it("accepts a rating sent as a form string", () => {
    const result = parseShelfInput({ ...valid, rating: "5" });
    expect(result.ok && result.value.rating).toBe(5);
  });

  it("requires a name and a known category", () => {
    const result = parseShelfInput({ name: "   ", category: "snacks" });
    expect(result.ok).toBe(false);
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual(["category", "name"]);
  });

  it("refuses ratings outside 1 to 5 or not whole", () => {
    for (const rating of [0, 6, 3.5, "abc", true]) {
      const result = parseShelfInput({ ...valid, rating });
      expect(!result.ok && result.errors.rating).toBeTruthy();
    }
  });

  it("refuses text over the length limits", () => {
    const result = parseShelfInput({ ...valid, name: "x".repeat(121), brand: "b".repeat(81), notes: "n".repeat(2001) });
    expect(!result.ok && Object.keys(result.errors).sort()).toEqual(["brand", "name", "notes"]);
  });

  it("refuses dates that don't exist", () => {
    expect(!parseShelfInput({ ...valid, openedOn: "2026-02-30" }).ok).toBe(true);
    expect(!parseShelfInput({ ...valid, openedOn: "yesterday" }).ok).toBe(true);
  });

  it("refuses a bad product link", () => {
    expect(!parseShelfInput({ ...valid, productId: -1 }).ok).toBe(true);
    expect(!parseShelfInput({ ...valid, productId: "abc" }).ok).toBe(true);
  });

  it("ignores fields a client must not set, like userId", () => {
    const result = parseShelfInput({ ...valid, userId: 999, id: 5 });
    expect(result.ok && "userId" in result.value).toBe(false);
    expect(result.ok && "id" in result.value).toBe(false);
  });

  it("refuses a body that isn't an object", () => {
    expect(parseShelfInput(null).ok).toBe(false);
    expect(parseShelfInput([valid]).ok).toBe(false);
    expect(parseShelfInput("name").ok).toBe(false);
  });
});

describe("parseShelfPatch", () => {
  it("checks and returns only the fields sent", () => {
    expect(parseShelfPatch({ rating: 2 })).toEqual({ ok: true, value: { rating: 2 } });
  });

  it("can clear an optional field", () => {
    expect(parseShelfPatch({ brand: "" })).toEqual({ ok: true, value: { brand: null } });
  });

  it("still refuses a blank name if the name is sent", () => {
    expect(parseShelfPatch({ name: "" }).ok).toBe(false);
  });

  it("refuses an empty change or one with only unknown fields", () => {
    expect(parseShelfPatch({}).ok).toBe(false);
    expect(parseShelfPatch({ userId: 2 }).ok).toBe(false);
  });
});

describe("isIsoDate", () => {
  it("knows leap years", () => {
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(isIsoDate("2026-02-29")).toBe(false);
  });
});
