/**
 * The shop's products, read from the public DummyJSON API. This is outside
 * data shown for browsing only; what people save lives in our own database
 * (My Shelf).
 */

export type ShopProduct = {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
};

export type ShopSection = { slug: string; label: string; products: ShopProduct[] };

/** The DummyJSON categories that fit a skin and hair care shop, in page order. */
export const SHOP_CATEGORIES = [
  { slug: "skin-care", label: "Skin care" },
  { slug: "beauty", label: "Makeup" },
  { slug: "fragrances", label: "Fragrances" },
] as const;

type FetchLike = (url: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>;

async function getCategory(fetchFn: FetchLike, slug: string): Promise<ShopProduct[]> {
  const res = await fetchFn(`https://dummyjson.com/products/category/${slug}`, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`Failed to fetch ${slug}`);
  const data = await res.json();
  return Array.isArray(data.products) ? data.products : [];
}

/**
 * Every shop section that loaded and has products. One category failing
 * doesn't take the page down; it's only an error if none load at all.
 */
export async function getShopSections(fetchFn: FetchLike = fetch): Promise<ShopSection[]> {
  const results = await Promise.allSettled(SHOP_CATEGORIES.map((c) => getCategory(fetchFn, c.slug)));
  if (results.every((r) => r.status === "rejected")) throw new Error("Failed to fetch products");
  return SHOP_CATEGORIES.flatMap((category, i) => {
    const result = results[i];
    if (result.status !== "fulfilled" || !result.value.length) return [];
    return [{ slug: category.slug, label: category.label, products: result.value }];
  });
}
