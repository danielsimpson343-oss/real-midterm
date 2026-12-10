"use client";

import { useState } from "react";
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
 * A product's photo. If it has none, or the photo fails to load, a simple
 * tile with the brand and a category mark stands in for it.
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
  const [failed, setFailed] = useState(false);

  if (thumbnail && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote Unsplash/DummyJSON photos
      <img src={thumbnail} alt={name} className="product-photo" loading="lazy" onError={() => setFailed(true)} />
    );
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
