import type { Metadata } from "next";
import Link from "next/link";
import { getShopSections } from "@/lib/shop";

export const metadata: Metadata = { title: "Shop · HYL" };

export default async function ProductsPage() {
  const sections = await getShopSections();
  const total = sections.reduce((n, s) => n + s.products.length, 0);

  return (
    <main className="page">
      <h1>Shop All Products</h1>
      <p className="muted">
        {total} products across skin care, makeup and fragrance. Open one to add it to your shelf.
      </p>
      <nav aria-label="Shop sections" className="actions" style={{ marginTop: 0 }}>
        {sections.map((s) => (
          <a key={s.slug} href={`#${s.slug}`} className="tag" style={{ marginTop: 0 }}>
            {s.label} ({s.products.length})
          </a>
        ))}
      </nav>

      {sections.map((section) => (
        <section key={section.slug} id={section.slug} aria-labelledby={`${section.slug}-heading`}>
          <h2 id={`${section.slug}-heading`} style={{ marginTop: "2rem" }}>
            {section.label}
          </h2>
          <div className="shelf-grid" style={{ marginTop: "0.75rem" }}>
            {section.products.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`} className="card">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote DummyJSON thumbnails, as before */}
                <img src={product.thumbnail} alt={product.title} style={{ width: "100%", borderRadius: "4px" }} />
                <h3 style={{ marginTop: "0.5rem" }}>{product.title}</h3>
                <p>${product.price}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
