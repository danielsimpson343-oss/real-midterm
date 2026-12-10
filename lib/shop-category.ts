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
