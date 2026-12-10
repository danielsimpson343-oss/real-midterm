"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CatalogSection } from "@/lib/catalog";
import ProductImage from "./product-image";

const formatPrice = (n: number) => `$${n.toFixed(2)}`;

/** The shop's sections, loaded from our own GET /api/products. */
export default function ShopCatalog() {
  const [sections, setSections] = useState<CatalogSection[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error ?? "Couldn't load products.");
        setSections(body.sections);
      })
      .catch((e: Error) => setError(e.message || "Couldn't load products."));
  }, []);

  if (error)
    return (
      <p role="alert" className="error">
        {error}
      </p>
    );
  if (!sections) return <p className="muted">Loading products…</p>;

  const total = sections.reduce((n, s) => n + s.products.length, 0);

  return (
    <>
      <p className="muted">
        {total} products, including HYL&apos;s own hair, skin and body care. Open one to add it to your shelf.
      </p>
      <nav aria-label="Shop sections" className="actions" style={{ marginTop: 0 }}>
        {sections.map((s) => (
          <a key={s.category} href={`#${s.category}`} className="tag" style={{ marginTop: 0 }}>
            {s.label} ({s.products.length})
          </a>
        ))}
      </nav>

      {sections.map((section) => (
        <section key={section.category} id={section.category} aria-labelledby={`${section.category}-heading`}>
          <h2 id={`${section.category}-heading`} style={{ marginTop: "2rem" }}>
            {section.label}
          </h2>
          <div className="shelf-grid" style={{ marginTop: "0.75rem" }}>
            {section.products.map((product) => (
              <Link key={product.key} href={product.href} className="card">
                <ProductImage name={product.name} thumbnail={product.thumbnail} category={product.category} />
                <h3 style={{ marginTop: "0.5rem" }}>{product.name}</h3>
                {product.source === "hyl" && <span className="tag">HYL exclusive</span>}
                <p style={{ marginTop: "0.25rem" }}>{formatPrice(product.price)}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
