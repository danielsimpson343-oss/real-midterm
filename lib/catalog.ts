import { asc, eq } from "drizzle-orm";
import { products } from "../drizzle/schema";
import type { Database } from "./db";
import { hylPhotoCredit, hylPhotoUrl, type PhotoCredit } from "./hyl-photos";
import type { Category } from "./shelf-validation";
import { getShopSections } from "./shop";
import { addHylToShelfHref, addToShelfHref, shelfCategoryFor } from "./shop-category";

/**
 * The shop's catalog: HYL's own products from our database, plus the
 * DummyJSON ones, merged into sections by category. Served to the pages by
 * GET /api/products.
 */

export type CatalogProduct = {
  key: string;
  source: "hyl" | "dummyjson";
  href: string;
  name: string;
  brand: string | null;
  price: number;
  thumbnail: string | null;
  /** Who took the photo, for stock photos that need a credit. */
  photoCredit: PhotoCredit | null;
  category: Category;
  addToShelfHref: string;
};

/**
 * One section of the shop. HYL's own products are grouped by category; every
 * other brand's product goes in one "Other brands" section at the end, so the
 * shop leads with HYL. `id` is unique and used as the page anchor.
 */
export type CatalogSection = { id: string; label: string; products: CatalogProduct[] };

export const OTHER_BRANDS_ID = "other-brands";

export type HylProduct = typeof products.$inferSelect;

/** Section order and headings on the shop page. */
export const SECTION_ORDER: { category: Category; label: string }[] = [
  { category: "hair", label: "Hair care" },
  { category: "skin", label: "Skin care" },
  { category: "body", label: "Body care" },
  { category: "makeup", label: "Makeup" },
  { category: "fragrance", label: "Fragrances" },
  { category: "other", label: "More" },
];

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isSlug(value: string): boolean {
  return value.length <= 80 && SLUG.test(value);
}

export function fromHyl(p: HylProduct): CatalogProduct {
  const category = p.category as Category;
  return {
    key: `hyl-${p.slug}`,
    source: "hyl",
    href: `/products/hyl/${p.slug}`,
    name: p.name,
    brand: p.brand,
    price: p.priceCents / 100,
    thumbnail: hylPhotoUrl(p.slug),
    photoCredit: hylPhotoCredit(p.slug),
    category,
    addToShelfHref: addHylToShelfHref({ name: p.name, brand: p.brand, category }),
  };
}

/**
 * HYL's products grouped into SECTION_ORDER, then every other brand's product
 * in one "Other brands" section (in the order given). Empty sections are dropped.
 */
export function toSections(all: CatalogProduct[]): CatalogSection[] {
  const hyl = all.filter((p) => p.source === "hyl");
  const others = all.filter((p) => p.source !== "hyl");
  const sections: CatalogSection[] = SECTION_ORDER.flatMap(({ category, label }) => {
    const inSection = hyl.filter((p) => p.category === category);
    return inSection.length ? [{ id: category, label, products: inSection }] : [];
  });
  if (others.length) sections.push({ id: OTHER_BRANDS_ID, label: "Other brands", products: others });
  return sections;
}

export function createCatalogService(db: Database, loadDummyJson: typeof getShopSections = getShopSections) {
  return {
    async listHyl(): Promise<HylProduct[]> {
      return db.select().from(products).orderBy(asc(products.category), asc(products.name));
    },

    async getHyl(slug: string): Promise<HylProduct | null> {
      if (!isSlug(slug)) return null;
      const [product] = await db.select().from(products).where(eq(products.slug, slug));
      return product ?? null;
    },

    /**
     * Every section of the shop. Either source failing still shows the other;
     * it's an error only if both fail.
     */
    async sections(): Promise<CatalogSection[]> {
      const [hyl, dummy] = await Promise.allSettled([this.listHyl(), loadDummyJson()]);
      if (hyl.status === "rejected" && dummy.status === "rejected") throw new Error("Failed to load products");
      const all: CatalogProduct[] = [];
      if (hyl.status === "fulfilled") all.push(...hyl.value.map(fromHyl));
      if (dummy.status === "fulfilled") {
        for (const section of dummy.value) {
          for (const p of section.products) {
            all.push({
              key: `dj-${p.id}`,
              source: "dummyjson",
              href: `/products/${p.id}`,
              name: p.title,
              brand: null,
              price: p.price,
              thumbnail: p.thumbnail,
              photoCredit: null,
              category: shelfCategoryFor(section.slug),
              addToShelfHref: addToShelfHref({ id: p.id, title: p.title, category: section.slug }),
            });
          }
        }
      }
      return toSections(all);
    },
  };
}

export type CatalogService = ReturnType<typeof createCatalogService>;
