import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDatabase } from "../test/pglite";
import type { CurrentUser } from "./session";
import { createShelfApi, parseId } from "./shelf-api";
import { createShelfService } from "./shelf-service";

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
let ada: CurrentUser;
let bob: CurrentUser;
let signedIn: CurrentUser | null;
let api: ReturnType<typeof createShelfApi>;

beforeEach(async () => {
  testDb = await createTestDatabase();
  ada = { id: await testDb.addUser("ada@example.com"), name: "ada", email: "ada@example.com" };
  bob = { id: await testDb.addUser("bob@example.com"), name: "bob", email: "bob@example.com" };
  signedIn = ada;
  api = createShelfApi({ getUser: async () => signedIn, service: createShelfService(testDb.database) });
});
afterEach(() => testDb.close());

const req = (method: string, body?: unknown) =>
  new Request("http://localhost/api/shelf", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

async function addItem(name = "Shea Butter", extra: Record<string, unknown> = {}) {
  const res = await api.create(req("POST", { name, category: "body", ...extra }));
  expect(res.status).toBe(201);
  return (await res.json()).item;
}

describe("signed out", () => {
  it("refuses every request with 401 and changes nothing", async () => {
    const item = await addItem();
    signedIn = null;

    expect((await api.list(req("GET"))).status).toBe(401);
    expect((await api.create(req("POST", { name: "X", category: "skin" }))).status).toBe(401);
    expect((await api.get(req("GET"), String(item.id))).status).toBe(401);
    expect((await api.update(req("PATCH", { name: "Changed" }), String(item.id))).status).toBe(401);
    expect((await api.remove(req("DELETE"), String(item.id))).status).toBe(401);

    signedIn = ada;
    const after = await (await api.get(req("GET"), String(item.id))).json();
    expect(after.item.name).toBe("Shea Butter");
  });
});

describe("create and read", () => {
  it("creates an item owned by the signed-in user, ignoring a userId in the body", async () => {
    const item = await addItem("Argan Oil", { userId: bob.id, rating: 5 });
    expect(item.userId).toBe(ada.id);
    expect(item.rating).toBe(5);
  });

  it("lists only the caller's own items, newest change first", async () => {
    await addItem("First");
    await addItem("Second");
    signedIn = bob;
    await addItem("Bob's");

    signedIn = ada;
    const { items } = await (await api.list(req("GET"))).json();
    expect(items.map((i: { name: string }) => i.name)).toEqual(["Second", "First"]);
  });

  it("answers 400 with field messages for invalid input", async () => {
    const res = await api.create(req("POST", { name: "", category: "nope", rating: 9 }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(Object.keys(body.fields).sort()).toEqual(["category", "name", "rating"]);
    expect((await (await api.list(req("GET"))).json()).items).toHaveLength(0);
  });

  it("answers 400 for a body that isn't JSON", async () => {
    expect((await api.create(req("POST", "{not json"))).status).toBe(400);
  });
});

describe("someone else's item", () => {
  it("is not found for reading, changing or deleting, and stays untouched", async () => {
    signedIn = bob;
    const bobs = await addItem("Bob's Pomade");

    signedIn = ada;
    expect((await api.get(req("GET"), String(bobs.id))).status).toBe(404);
    expect((await api.update(req("PATCH", { name: "Hacked" }), String(bobs.id))).status).toBe(404);
    expect((await api.remove(req("DELETE"), String(bobs.id))).status).toBe(404);

    signedIn = bob;
    const still = await (await api.get(req("GET"), String(bobs.id))).json();
    expect(still.item.name).toBe("Bob's Pomade");
  });
});

describe("update", () => {
  it("changes only the fields sent", async () => {
    const item = await addItem("Toner", { brand: "Clear", rating: 3 });
    const res = await api.update(req("PATCH", { rating: 4 }), String(item.id));
    expect(res.status).toBe(200);
    const { item: updated } = await res.json();
    expect(updated).toMatchObject({ name: "Toner", brand: "Clear", rating: 4 });
  });

  it("refuses invalid changes with 400 and keeps the old values", async () => {
    const item = await addItem("Toner");
    expect((await api.update(req("PATCH", { name: "  " }), String(item.id))).status).toBe(400);
    const { item: same } = await (await api.get(req("GET"), String(item.id))).json();
    expect(same.name).toBe("Toner");
  });

  it("answers 404 for an id that doesn't exist", async () => {
    expect((await api.update(req("PATCH", { name: "X" }), "9999")).status).toBe(404);
  });
});

describe("delete", () => {
  it("removes the item, then it's gone", async () => {
    const item = await addItem();
    expect((await api.remove(req("DELETE"), String(item.id))).status).toBe(204);
    expect((await api.get(req("GET"), String(item.id))).status).toBe(404);
    expect((await api.remove(req("DELETE"), String(item.id))).status).toBe(404);
  });
});

describe("parseId", () => {
  it("accepts positive whole numbers only", () => {
    expect(parseId("12")).toBe(12);
    for (const bad of ["0", "-1", "1.5", "abc", "01", "", "99999999999", "1e3"]) expect(parseId(bad)).toBeNull();
  });

  it("answers 404, not a crash, for a malformed id", async () => {
    expect((await api.get(req("GET"), "abc")).status).toBe(404);
    expect((await api.remove(req("DELETE"), "-5")).status).toBe(404);
  });
});
