import type { Metadata } from "next";
import ShopCatalog from "./shop-catalog";

export const metadata: Metadata = { title: "Shop · HYL" };

export default function ProductsPage() {
  return (
    <main className="page">
      <h1>Shop All Products</h1>
      <ShopCatalog />
    </main>
  );
}
