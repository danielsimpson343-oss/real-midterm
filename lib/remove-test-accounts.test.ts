import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { shelfItems, users } from "../drizzle/schema";
import { createTestDatabase } from "../test/pglite";

const SCRIPT = readFileSync("db/one-off/remove_test_accounts.sql", "utf8");

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
beforeEach(async () => {
  testDb = await createTestDatabase();
});
afterEach(async () => {
  await testDb.close();
});

const emails = async () => (await testDb.database.select().from(users)).map((u) => u.email).sort();

describe("db/one-off/remove_test_accounts.sql", () => {
  it("removes the capstone test accounts and their shelf items, and keeps everyone else", async () => {
    const testA = await testDb.addUser("capstone-test-a@example.com");
    await testDb.addUser("capstone-test-g@example.com");
    const real = await testDb.addUser("daniel@example.com");
    // Look-alikes that must survive: not on the list exactly.
    await testDb.addUser("capstone-test-h@example.com");
    await testDb.addUser("capstone-test-a@example.org");
    await testDb.database.insert(shelfItems).values([
      { userId: testA, name: "Argan Oil", category: "hair" },
      { userId: real, name: "Shea Butter", category: "body" },
    ]);

    await testDb.client.exec(SCRIPT);

    expect(await emails()).toEqual(["capstone-test-a@example.org", "capstone-test-h@example.com", "daniel@example.com"]);
    const items = await testDb.database.select().from(shelfItems);
    expect(items.map((i) => i.name)).toEqual(["Shea Butter"]);
  });

  it("is safe to run twice", async () => {
    await testDb.addUser("capstone-test-b@example.com");
    await testDb.client.exec(SCRIPT);
    await testDb.client.exec(SCRIPT);
    expect(await emails()).toEqual([]);
  });
});
