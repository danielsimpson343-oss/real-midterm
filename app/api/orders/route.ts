import { orderApi } from "@/lib/orders";

/** GET /api/orders — the signed-in user's orders, newest first. */
export function GET(request: Request) {
  return orderApi.list(request);
}

/** POST /api/orders — place an order from a cart of { slug, quantity } lines. */
export function POST(request: Request) {
  return orderApi.create(request);
}
