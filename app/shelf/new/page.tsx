import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/shelf-validation";
import ShelfForm, { emptyValues } from "../shelf-form";

export const metadata: Metadata = { title: "Add a product · HYL" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function NewShelfItemPage({ searchParams }: PageProps<"/shelf/new">) {
  // "Add to my shelf" on a shop product pre-fills the form. These are only
  // starting values for the form; the API checks whatever is submitted.
  const params = await searchParams;
  const category = first(params.category);
  const productId = first(params.productId);
  const initial = {
    ...emptyValues,
    name: first(params.name).slice(0, 120),
    brand: first(params.brand).slice(0, 80),
    category: (CATEGORIES as readonly string[]).includes(category) ? category : "",
    productId: /^\d{1,9}$/.test(productId) ? productId : "",
  };

  return (
    <main className="page narrow" style={{ maxWidth: 640 }}>
      <h1>Add a product</h1>
      <p className="muted">Add something you own or use to your shelf.</p>
      <ShelfForm initial={initial} />
    </main>
  );
}
