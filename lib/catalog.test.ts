import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { products } from "../drizzle/schema";
import { createTestDatabase } from "../test/pglite";
import { createCatalogService, isSlug, toSections, type CatalogProduct } from "./catalog";
import type { ShopSection } from "./shop";

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
beforeEach(async () => {
  testDb = await createTestDatabase();
});
// Some tests close the database on purpose to simulate an outage.
afterEach(async () => {
  if (!testDb.client.closed) await testDb.close();
});

const dummy = (sections: ShopSection[]) => async () => sections;
const failing = async (): Promise<ShopSection[]> => {
  throw new Error("down");
};
const djSections: ShopSection[] = [
  { slug: "skin-care", label: "Skin care", products: [{ id: 101, title: "Hand Soap", price: 8.99, thumbnail: "t.png" }] },
  { slug: "beauty", label: "Makeup", products: [{ id: 1, title: "Mascara", price: 9.99, thumbnail: "m.png" }] },
];

describe("the seeded HYL catalog (db/002_hyl_catalog.sql)", () => {
  it("has hair, skin and body products with valid prices", async () => {
    const all = await createCatalogService(testDb.database, dummy([])).listHyl();
    expect(all.length).toBeGreaterThanOrEqual(15);
    expect(new Set(all.map((p) => p.category))).toEqual(new Set(["hair", "skin", "body"]));
    expect(all.every((p) => p.priceCents > 0 && p.brand === "HYL")).toBe(true);
  });

  it("can be re-run without duplicating products", async () => {
    const { readFileSync } = await import("node:fs");
    const before = (await testDb.database.select().from(products)).length;
    await testDb.client.exec(readFileSync("db/002_hyl_catalog.sql", "utf8"));
    expect((await testDb.database.select().from(products)).length).toBe(before);
  });
});

describe("getHyl", () => {
  it("finds a product by slug", async () => {
    const product = await createCatalogService(testDb.database, dummy([])).getHyl("curl-defining-cream");
    expect(product?.name).toBe("Curl Defining Cream");
  });

  it("returns null for an unknown or malformed slug", async () => {
    const service = createCatalogService(testDb.database, dummy([]));
    expect(await service.getHyl("no-such-thing")).toBeNull();
    expect(await service.getHyl("../etc/passwd")).toBeNull();
    expect(await service.getHyl("Curl Cream")).toBeNull();
  });
});

describe("sections", () => {
  it("groups HYL products by category, then puts every other brand in one last section", async () => {
    const sections = await createCatalogService(testDb.database, dummy(djSections)).sections();
    expect(sections.map((s) => s.label)).toEqual(["Hair care", "Skin care", "Body care", "Other brands"]);
    expect(sections.map((s) => s.id)).toEqual(["hair", "skin", "body", "other-brands"]);

    const skin = sections.find((s) => s.id === "skin")!;
    expect(skin.products.every((p) => p.source === "hyl")).toBe(true);

    const others = sections.at(-1)!;
    expect(others.products.map((p) => p.name)).toEqual(["Hand Soap", "Mascara"]);
    expect(others.products[0]).toMatchObject({ source: "dummyjson", href: "/products/101", category: "skin" });
  });

  it("gives every section a unique id, even if HYL adds an 'other' product", () => {
    const hylOther = { source: "hyl", category: "other" } as CatalogProduct;
    const dj = { source: "dummyjson", category: "makeup" } as CatalogProduct;
    const ids = toSections([hylOther, dj]).map((s) => s.id);
    expect(ids).toEqual(["other", "other-brands"]);
  });

  it("links HYL products to their own page and pre-fills Add to my shelf without a product id", async () => {
    const sections = await createCatalogService(testDb.database, dummy([])).sections();
    const cream = sections.flatMap((s) => s.products).find((p) => p.name === "Curl Defining Cream")!;
    expect(cream.href).toBe("/products/hyl/curl-defining-cream");
    expect(cream.price).toBe(17.99);
    const params = new URL(cream.addToShelfHref, "http://x").searchParams;
    expect(Object.fromEntries(params)).toEqual({ name: "Curl Defining Cream", brand: "HYL", category: "hair" });
  });

  it("still shows HYL products when DummyJSON is down", async () => {
    const sections = await createCatalogService(testDb.database, failing).sections();
    expect(sections.flatMap((s) => s.products).every((p) => p.source === "hyl")).toBe(true);
    expect(sections.length).toBe(3);
  });

  it("still shows DummyJSON products when the database is down", async () => {
    const service = createCatalogService(testDb.database, dummy(djSections));
    await testDb.close();
    const sections = await service.sections();
    expect(sections.flatMap((s) => s.products).map((p) => p.name)).toEqual(["Hand Soap", "Mascara"]);
  });

  it("fails only when both sources fail", async () => {
    const service = createCatalogService(testDb.database, failing);
    await testDb.close();
    await expect(service.sections()).rejects.toThrow("Failed to load products");
  });
});

describe("isSlug", () => {
  it("accepts lowercase words joined by dashes only", () => {
    expect(isSlug("satin-sleep-bonnet")).toBe(true);
    for (const bad of ["", "Satin", "a--b", "-a", "a-", "a b", "a/b", "x".repeat(81)]) expect(isSlug(bad)).toBe(false);
  });
});
