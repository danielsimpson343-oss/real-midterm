import { orderApi } from "@/lib/orders";

type Context = { params: Promise<{ id: string }> };

/** GET /api/orders/:id — one of the signed-in user's orders, with its lines. */
export async function GET(request: Request, { params }: Context) {
  return orderApi.get(request, (await params).id);
}
