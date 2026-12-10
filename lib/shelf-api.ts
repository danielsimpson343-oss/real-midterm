import type { CurrentUser } from "./session";
import type { ShelfService } from "./shelf-service";
import { parseShelfInput, parseShelfPatch } from "./shelf-validation";

/**
 * The /api/shelf handlers, written against injected dependencies so tests can
 * run them without Next.js or Neon. The route files wire in the real ones.
 *
 * Rules, in order, for every request:
 *  1. No valid session → 401. Nothing is read or written.
 *  2. An id that isn't a positive whole number, or an item that isn't the
 *     caller's own → 404 (we don't admit other people's items exist).
 *  3. Bad JSON or invalid fields → 400 with a message per field.
 */
export type ShelfApiDeps = {
  getUser: (request: Request) => Promise<CurrentUser | null>;
  service: ShelfService;
};

const json = (body: unknown, status = 200) => Response.json(body, { status });
const unauthorized = () => json({ error: "Sign in to use your shelf." }, 401);
const notFound = () => json({ error: "Item not found." }, 404);

export function parseId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const id = Number(raw);
  return id <= 2_147_483_647 ? id : null;
}

async function readJson(request: Request): Promise<{ ok: true; body: unknown } | { ok: false }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false };
  }
}

const badJson = () => json({ error: "The request body must be JSON." }, 400);
const invalid = (errors: Record<string, string | undefined>) =>
  json({ error: "Please fix the highlighted fields.", fields: errors }, 400);

export function createShelfApi({ getUser, service }: ShelfApiDeps) {
  return {
    async list(request: Request) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      return json({ items: await service.list(user.id) });
    },

    async create(request: Request) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      const parsed = await readJson(request);
      if (!parsed.ok) return badJson();
      const input = parseShelfInput(parsed.body);
      if (!input.ok) return invalid(input.errors);
      return json({ item: await service.create(user.id, input.value) }, 201);
    },

    async get(request: Request, rawId: string) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      const id = parseId(rawId);
      const item = id ? await service.get(user.id, id) : null;
      return item ? json({ item }) : notFound();
    },

    async update(request: Request, rawId: string) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      const id = parseId(rawId);
      if (!id) return notFound();
      const parsed = await readJson(request);
      if (!parsed.ok) return badJson();
      const changes = parseShelfPatch(parsed.body);
      if (!changes.ok) return invalid(changes.errors);
      const item = await service.update(user.id, id, changes.value);
      return item ? json({ item }) : notFound();
    },

    async remove(request: Request, rawId: string) {
      const user = await getUser(request);
      if (!user) return unauthorized();
      const id = parseId(rawId);
      if (!id) return notFound();
      return (await service.remove(user.id, id)) ? new Response(null, { status: 204 }) : notFound();
    },
  };
}
