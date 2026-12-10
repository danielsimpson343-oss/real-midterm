import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDatabase } from "../test/pglite";
import { createCatalogService, fromHyl } from "./catalog";
import { HYL_PHOTOS, hylPhotoCredit, hylPhotoUrl } from "./hyl-photos";

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
beforeEach(async () => {
  testDb = await createTestDatabase();
});
afterEach(async () => {
  await testDb.close();
});

const noDummy = async () => [];

describe("HYL product photos", () => {
  it("covers every product seeded by db/002_hyl_catalog.sql, and nothing else", async () => {
    const seeded = (await createCatalogService(testDb.database, noDummy).listHyl()).map((p) => p.slug);
    expect(Object.keys(HYL_PHOTOS).sort()).toEqual([...seeded].sort());
  });

  it("gives every seeded product a photo and a credit through fromHyl", async () => {
    const all = await createCatalogService(testDb.database, noDummy).listHyl();
    for (const p of all.map(fromHyl)) {
      expect(p.thumbnail).toMatch(/^https:\/\/images\.unsplash\.com\/photo-[0-9]+-[0-9a-f]+\?/);
      expect(p.photoCredit?.name).toBeTruthy();
      expect(p.photoCredit?.url).toMatch(/^https:\/\/unsplash\.com\/@[\w.]+\?utm_source=/);
    }
  });

  it("shows HYL photos in the shop's sections", async () => {
    const sections = await createCatalogService(testDb.database, noDummy).sections();
    const hair = sections.find((s) => s.category === "hair")!;
    expect(hair.products.every((p) => p.thumbnail?.startsWith("https://images.unsplash.com/"))).toBe(true);
  });

  it("only uses images.unsplash.com image ids, never other hosts", () => {
    for (const photo of Object.values(HYL_PHOTOS)) {
      expect(photo.imageId).toMatch(/^[0-9]+-[0-9a-f]+$/);
      expect(photo.username).toMatch(/^[\w.]+$/);
    }
  });

  it("builds a square cropped URL at the requested size", () => {
    const url = new URL(hylPhotoUrl("growth-hair-oil", 300)!);
    expect(url.hostname).toBe("images.unsplash.com");
    expect(url.searchParams.get("w")).toBe("300");
    expect(url.searchParams.get("h")).toBe("300");
    expect(url.searchParams.get("fit")).toBe("crop");
  });

  it("returns null for a product with no photo, so the page falls back to the tile", () => {
    expect(hylPhotoUrl("no-such-product")).toBeNull();
    expect(hylPhotoCredit("no-such-product")).toBeNull();
    expect(hylPhotoUrl("__proto__")).toBeNull();
  });
});
