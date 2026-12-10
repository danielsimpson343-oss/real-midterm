import type { OrderService } from "./order-service";
import { parseCart } from "./order-validation";
import type { CurrentUser } from "./session";
import { parseId } from "./shelf-api";

/**
 * The /api/orders handlers, written against injected dependencies like the
 * shelf API. Rules, in order, for every request:
 *  1. No valid session → 401. Nothing is read or written.
 *  2. An id that isn't a positive whole number, or an order that isn't the
 *     caller's own → 404.
 *  3. Bad JSON, an invalid cart or a product we don't sell → 400.
 */
export type OrderApiDeps = {
  getUser: (request: Request) => Promise<CurrentUser | null>;
  service: OrderService;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });
const unauthorized = () => json({ error: "Sign in to see or place orders." }, 401);
const notFound = () => json({ error: "Order not found." }, 404);

export function createOrderApi({ getUser, service }: OrderApiDeps) {
  return {
    async list(request: Request) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      return json({ orders: await service.list(user.id) });
    },

    async create(request: Request) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "The request body must be JSON." }, 400);
      }
      const cart = parseCart(body);
      if (!cart.ok) return json({ error: cart.error }, 400);
      const result = await service.place(user.id, cart.value);
      if (!result.ok) {
        return json(
          {
            error: "Some products in your cart are no longer sold. Remove them and try again.",
            unknown: result.unknownSlugs,
          },
          400,
        );
      }
      return json({ order: result.order }, 201);
    },

    async get(request: Request, rawId: string) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      const id = parseId(rawId);
      const order = id ? await service.get(user.id, id) : null;
      return order ? json({ order }) : notFound();
    },
  };
}
