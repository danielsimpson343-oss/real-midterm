import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "../drizzle/schema";
import { createTestDatabase } from "../test/pglite";

// lib/db.ts opens a Neon pool on import; tests never touch it.
vi.mock("./db", () => ({ db: {} }));

const { createAuth } = await import("./auth");

let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
let auth: ReturnType<typeof createAuth>;

beforeEach(async () => {
  testDb = await createTestDatabase();
  auth = createAuth(testDb.database, { secret: "test-secret-that-is-at-least-32-characters-long", inNextJs: false });
});
afterEach(() => testDb.close());

async function signUp(email: string, password: string, name = "Test") {
  return auth.api.signUpEmail({ body: { email, password, name } });
}

describe("sign-up and sign-in", () => {
  it("creates an account and stores a hash, never the plain password", async () => {
    await signUp("ada@example.com", "correct horse battery");

    const [user] = await testDb.database.select().from(schema.users).where(eq(schema.users.email, "ada@example.com"));
    expect(user).toBeDefined();
    const [account] = await testDb.database.select().from(schema.accounts).where(eq(schema.accounts.userId, user.id));
    expect(account.providerId).toBe("credential");
    expect(account.password).toBeTruthy();
    expect(account.password).not.toContain("correct horse battery");
  });

  it("signs in with the right password and refuses the wrong one", async () => {
    await signUp("ada@example.com", "correct horse battery");

    const ok = await auth.api.signInEmail({ body: { email: "ada@example.com", password: "correct horse battery" } });
    expect(ok.token).toBeTruthy();

    await expect(
      auth.api.signInEmail({ body: { email: "ada@example.com", password: "wrong password!!" } }),
    ).rejects.toThrow();
  });

  it("refuses a password shorter than 8 characters", async () => {
    await expect(signUp("short@example.com", "1234567")).rejects.toThrow();
    const users = await testDb.database.select().from(schema.users);
    expect(users).toHaveLength(0);
  });

  it("refuses a second account with the same email", async () => {
    await signUp("ada@example.com", "correct horse battery");
    await expect(signUp("ada@example.com", "another password")).rejects.toThrow();
    const users = await testDb.database.select().from(schema.users);
    expect(users).toHaveLength(1);
  });
});
