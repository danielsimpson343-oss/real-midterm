import type { Category } from "./shelf-validation";

/** Maps a shop (dummyjson) product category to the closest shelf category. */
export function shelfCategoryFor(shopCategory: string | undefined | null): Category {
  switch (shopCategory) {
    case "skin-care":
      return "skin";
    case "beauty":
      return "makeup";
    case "fragrances":
      return "fragrance";
    default:
      return "other";
  }
}

/** The /shelf/new link that pre-fills the form from a shop product. */
export function addToShelfHref(product: { id: number; title: string; brand?: string | null; category?: string | null }) {
  const params = new URLSearchParams({
    productId: String(product.id),
    name: product.title,
    category: shelfCategoryFor(product.category),
  });
  if (product.brand) params.set("brand", product.brand);
  return `/shelf/new?${params.toString()}`;
}

/**
 * The /shelf/new link for an HYL catalog product. No productId: shelf items
 * link only to DummyJSON product ids, so this just pre-fills the form.
 */
export function addHylToShelfHref(product: { name: string; brand: string; category: Category }) {
  const params = new URLSearchParams({ name: product.name, brand: product.brand, category: product.category });
  return `/shelf/new?${params.toString()}`;
}
