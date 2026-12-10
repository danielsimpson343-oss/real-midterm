import type { Category } from "@/lib/shelf-validation";

const ICONS: Record<Category, string> = {
  hair: "✿",
  skin: "❀",
  body: "✾",
  makeup: "✦",
  fragrance: "❖",
  other: "✧",
};

/**
 * A product's photo, or for HYL's own products (which have no photos) a
 * simple tile with the brand and a category mark.
 */
export default function ProductImage({
  name,
  thumbnail,
  category,
  large = false,
}: {
  name: string;
  thumbnail: string | null;
  category: Category;
  large?: boolean;
}) {
  if (thumbnail) {
    // eslint-disable-next-line @next/next/no-img-element -- remote DummyJSON thumbnails
    return <img src={thumbnail} alt={name} className="product-photo" />;
  }
  return (
    <div className={`product-tile tile-${category}${large ? " large" : ""}`} role="img" aria-label={name}>
      <span aria-hidden="true" className="tile-mark">
        {ICONS[category]}
      </span>
      <span aria-hidden="true" className="tile-brand">
        HYL
      </span>
    </div>
  );
}
