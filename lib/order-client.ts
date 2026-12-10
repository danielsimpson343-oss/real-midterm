import type { OrderWithItems } from "./order-service";
import type { CartLine } from "./order-validation";
import { call } from "./shelf-client";

/** Browser-side calls to /api/orders. */

export type OrderJson = Omit<OrderWithItems, "createdAt"> & { createdAt: string };

export const orderClient = {
  list: () => call<{ orders: OrderJson[] }>("/api/orders"),
  get: (id: string) => call<{ order: OrderJson }>(`/api/orders/${encodeURIComponent(id)}`),
  place: (items: CartLine[]) =>
    call<{ order: OrderJson }>("/api/orders", { method: "POST", body: JSON.stringify({ items }) }),
};

export const formatCents = (cents: number) => `$${(cents / 100).toFixed(2)}`;
