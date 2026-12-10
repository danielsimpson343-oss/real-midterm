"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import { UNSPLASH_URL } from "@/lib/hyl-photos";
import { CATEGORY_LABELS } from "@/lib/shelf-validation";
import ProductImage from "../../product-image";
import AddToCart from "./add-to-cart";

type Detail = CatalogProduct & { description: string };

/** One HYL product, loaded from our own GET /api/products/:slug. */
export default function HylProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.status === 404) throw new Error("We couldn't find that product.");
        if (!res.ok) throw new Error(body.error ?? "Couldn't load this product.");
        setProduct(body.product);
      })
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  const back = <Link href="/products">&larr; Back to all products</Link>;

  if (error)
    return (
      <>
        {back}
        <p role="alert" className="error" style={{ marginTop: "1.5rem" }}>
          {error}
        </p>
      </>
    );
  if (!product)
    return (
      <>
        {back}
        <p className="muted" style={{ marginTop: "1.5rem" }}>
          Loading…
        </p>
      </>
    );

  return (
    <>
      {back}
      <h1 style={{ marginTop: "1rem" }}>{product.name}</h1>
      <p className="muted">
        {product.brand} · {CATEGORY_LABELS[product.category]} · <span className="tag">HYL exclusive</span>
      </p>
      <div style={{ maxWidth: 400 }}>
        <ProductImage name={product.name} thumbnail={product.thumbnail} category={product.category} large />
        {product.photoCredit && (
          <p className="muted" style={{ fontSize: "0.8rem", marginTop: "0.25rem" }}>
            Photo by{" "}
            <a href={product.photoCredit.url} target="_blank" rel="noreferrer">
              {product.photoCredit.name}
            </a>{" "}
            on{" "}
            <a href={UNSPLASH_URL} target="_blank" rel="noreferrer">
              Unsplash
            </a>
          </p>
        )}
      </div>
      <p style={{ fontSize: "1.25rem", fontWeight: "bold", marginTop: "1rem" }}>${product.price.toFixed(2)}</p>
      <p style={{ lineHeight: 1.6, marginTop: "0.5rem" }}>{product.description}</p>
      <div className="actions">
        <AddToCart slug={slug} />
        <Link href={product.addToShelfHref} className="button secondary">
          + Add to my shelf
        </Link>
      </div>
    </>
  );
}
