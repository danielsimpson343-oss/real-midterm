import { createCatalogService } from "@/lib/catalog";
import { db } from "@/lib/db";

const catalog = createCatalogService(db);

/** GET /api/products: the whole shop, in sections. Public and read-only. */
export async function GET() {
  try {
    return Response.json({ sections: await catalog.sections() });
  } catch {
    return Response.json({ error: "Couldn't load products. Please try again." }, { status: 502 });
  }
}
