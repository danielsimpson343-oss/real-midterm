import type { ShelfItem } from "./shelf-service";
import type { FieldErrors, ShelfInput } from "./shelf-validation";

/**
 * Browser-side calls to /api/shelf. Pages never touch the database: they go
 * through these, and the API checks who's asking.
 */

export type ShelfItemJson = Omit<ShelfItem, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; error: string; fields?: FieldErrors };

export async function call<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      cache: "no-store",
    });
  } catch {
    return { ok: false, status: 0, error: "Couldn't reach the server. Check your connection and try again." };
  }
  if (res.status === 401 && typeof window !== "undefined") {
    // Session expired mid-visit: a full load (not router.push) drops any stale client state.
    const here = window.location.pathname + window.location.search;
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/sign-in?next=${encodeURIComponent(here)}`);
  }
  if (res.status === 204) return { ok: true, data: undefined as T };
  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, error: body.error ?? "Something went wrong.", fields: body.fields };
  return { ok: true, data: body as T };
}

export const shelfClient = {
  list: () => call<{ items: ShelfItemJson[] }>("/api/shelf"),
  get: (id: string) => call<{ item: ShelfItemJson }>(`/api/shelf/${encodeURIComponent(id)}`),
  create: (input: Partial<ShelfInput>) =>
    call<{ item: ShelfItemJson }>("/api/shelf", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, changes: Partial<ShelfInput>) =>
    call<{ item: ShelfItemJson }>(`/api/shelf/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }),
  remove: (id: string) => call<void>(`/api/shelf/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
