import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { orderItems, orders, products, users } from "../drizzle/schema";
import { createTestDatabase } from "../test/pglite";
import { createOrderApi } from "./order-api";
import { createOrderService } from "./order-service";
import type { CurrentUser } from "./session";
import { eq } from "drizzle-orm";

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
let ada: CurrentUser;
let bob: CurrentUser;
let signedIn: CurrentUser | null;
let api: ReturnType<typeof createOrderApi>;

beforeEach(async () => {
  testDb = await createTestDatabase();
  ada = { id: await testDb.addUser("ada@example.com"), name: "ada", email: "ada@example.com" };
  bob = { id: await testDb.addUser("bob@example.com"), name: "bob", email: "bob@example.com" };
  signedIn = ada;
  api = createOrderApi({ getUser: async () => signedIn, service: createOrderService(testDb.database) });
});
afterEach(() => testDb.close());

const req = (method: string, body?: unknown) =>
  new Request("http://localhost/api/orders", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

async function placeOrder(items: unknown) {
  const res = await api.create(req("POST", { items }));
  return { status: res.status, body: await res.json() };
}

const countOrders = async () => (await testDb.database.select().from(orders)).length;

describe("placing an order", () => {
  it("prices it from the database and saves every line", async () => {
    // Seeded prices: Curl Defining Cream $17.99, Rosemary Growth Hair Oil $18.99.
    const { status, body } = await placeOrder([
      { slug: "curl-defining-cream", quantity: 2 },
      { slug: "growth-hair-oil", quantity: 1 },
    ]);
    expect(status).toBe(201);
    expect(body.order).toMatchObject({ userId: ada.id, status: "placed", totalCents: 2 * 1799 + 1899 });
    expect(body.order.items).toHaveLength(2);
    expect(body.order.items[0]).toMatchObject({
      slug: "curl-defining-cream",
      name: "Curl Defining Cream",
      priceCents: 1799,
      quantity: 2,
    });
  });

  it("ignores any price the browser sends", async () => {
    const { body } = await placeOrder([{ slug: "curl-defining-cream", quantity: 1, priceCents: 1 }]);
    expect(body.order.totalCents).toBe(1799);
  });

  it("keeps the price paid even if the product's price changes later", async () => {
    const { body } = await placeOrder([{ slug: "curl-defining-cream", quantity: 1 }]);
    await testDb.database.update(products).set({ priceCents: 9999 }).where(eq(products.slug, "curl-defining-cream"));
    const again = await (await api.get(req("GET"), String(body.order.id))).json();
    expect(again.order.items[0].priceCents).toBe(1799);
    expect(again.order.totalCents).toBe(1799);
  });

  it("refuses a product we don't sell and saves nothing", async () => {
    const { status, body } = await placeOrder([
      { slug: "curl-defining-cream", quantity: 1 },
      { slug: "no-such-product", quantity: 1 },
    ]);
    expect(status).toBe(400);
    expect(body.unknown).toEqual(["no-such-product"]);
    expect(await countOrders()).toBe(0);
  });

  it("refuses an invalid cart or bad JSON with 400 and saves nothing", async () => {
    expect((await placeOrder([])).status).toBe(400);
    expect((await placeOrder([{ slug: "curl-defining-cream", quantity: 0 }])).status).toBe(400);
    expect((await api.create(req("POST", "{not json"))).status).toBe(400);
    expect(await countOrders()).toBe(0);
  });

  it("saves the order to the signed-in user, never to a userId in the body", async () => {
    const res = await api.create(req("POST", { userId: bob.id, items: [{ slug: "shea-lip-balm", quantity: 1 }] }));
    expect((await res.json()).order.userId).toBe(ada.id);
  });

  it("saves the order and its lines together, or not at all", async () => {
    // Skip the API's checks so the order row saves but its line breaks a database rule (quantity ≤ 20).
    const service = createOrderService(testDb.database);
    await expect(service.place(ada.id, [{ slug: "curl-defining-cream", quantity: 999 }])).rejects.toThrow();
    expect(await countOrders()).toBe(0);
    expect((await testDb.database.select().from(orderItems)).length).toBe(0);
  });
});

describe("reading orders", () => {
  it("lists only the caller's own orders, newest first", async () => {
    await placeOrder([{ slug: "shea-lip-balm", quantity: 1 }]);
    await placeOrder([{ slug: "growth-hair-oil", quantity: 1 }]);
    signedIn = bob;
    await placeOrder([{ slug: "daily-moisturizer", quantity: 1 }]);

    signedIn = ada;
    const { orders: list } = await (await api.list(req("GET"))).json();
    expect(list.map((o: { items: { slug: string }[] }) => o.items[0].slug)).toEqual([
      "growth-hair-oil",
      "shea-lip-balm",
    ]);
  });

  it("answers 404 for someone else's order, a missing one or a bad id", async () => {
    const { body } = await placeOrder([{ slug: "shea-lip-balm", quantity: 1 }]);
    signedIn = bob;
    expect((await api.get(req("GET"), String(body.order.id))).status).toBe(404);
    expect((await api.get(req("GET"), "999999")).status).toBe(404);
    expect((await api.get(req("GET"), "abc")).status).toBe(404);
    expect((await api.get(req("GET"), "-1")).status).toBe(404);
  });
});

describe("signed out", () => {
  it("refuses every request with 401 and saves nothing", async () => {
    signedIn = null;
    expect((await api.list(req("GET"))).status).toBe(401);
    expect((await placeOrder([{ slug: "shea-lip-balm", quantity: 1 }])).status).toBe(401);
    expect((await api.get(req("GET"), "1")).status).toBe(401);
    expect(await countOrders()).toBe(0);
  });
});

describe("deleting a user", () => {
  it("deletes their orders and order lines with them", async () => {
    await placeOrder([{ slug: "shea-lip-balm", quantity: 2 }]);
    await testDb.database.delete(users).where(eq(users.id, ada.id));
    expect(await countOrders()).toBe(0);
    expect((await testDb.database.select().from(orderItems)).length).toBe(0);
  });
});
