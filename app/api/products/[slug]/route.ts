import { createCatalogService, fromHyl } from "@/lib/catalog";
import { db } from "@/lib/db";

const catalog = createCatalogService(db);

/** GET /api/products/:slug: one HYL product, or 404. Public and read-only. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await catalog.getHyl((await params).slug);
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });
  return Response.json({ product: { ...fromHyl(product), description: product.description } });
}
