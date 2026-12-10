/**
 * Rules for a shelf item, shared by the API (the real check) and the form
 * (for friendly messages before sending). Mirrors the CHECK constraints in
 * db/001_initial_schema.sql.
 */

export const CATEGORIES = ["skin", "hair", "body", "makeup", "fragrance", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  skin: "Skin care",
  hair: "Hair care",
  body: "Body care",
  makeup: "Makeup",
  fragrance: "Fragrance",
  other: "Other",
};

export const LIMITS = { name: 120, brand: 80, notes: 2000 } as const;

export type ShelfInput = {
  name: string;
  brand: string | null;
  category: Category;
  notes: string | null;
  rating: number | null;
  openedOn: string | null;
  productId: number | null;
};

export type FieldErrors = Partial<Record<keyof ShelfInput, string>>;

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

const FIELDS = ["name", "brand", "category", "notes", "rating", "openedOn", "productId"] as const;

function optionalText(value: unknown, max: number, label: string): { value?: string | null; error?: string } {
  if (value === undefined || value === null) return { value: null };
  if (typeof value !== "string") return { error: `${label} must be text.` };
  const trimmed = value.trim();
  if (!trimmed) return { value: null };
  if (trimmed.length > max) return { error: `${label} can be at most ${max} characters.` };
  return { value: trimmed };
}

/** A real calendar date written YYYY-MM-DD (so 2026-02-30 is refused). */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function parseField(field: (typeof FIELDS)[number], raw: unknown): { value?: unknown; error?: string } {
  switch (field) {
    case "name": {
      if (typeof raw !== "string" || !raw.trim()) return { error: "Give the product a name." };
      const name = raw.trim();
      if (name.length > LIMITS.name) return { error: `Name can be at most ${LIMITS.name} characters.` };
      return { value: name };
    }
    case "brand":
      return optionalText(raw, LIMITS.brand, "Brand");
    case "notes":
      return optionalText(raw, LIMITS.notes, "Notes");
    case "category":
      if (typeof raw !== "string" || !(CATEGORIES as readonly string[]).includes(raw)) {
        return { error: "Choose a category." };
      }
      return { value: raw };
    case "rating": {
      if (raw === undefined || raw === null || raw === "") return { value: null };
      const n = typeof raw === "string" ? Number(raw) : raw;
      if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 5) {
        return { error: "Rating must be a whole number from 1 to 5." };
      }
      return { value: n };
    }
    case "openedOn": {
      if (raw === undefined || raw === null || raw === "") return { value: null };
      if (typeof raw !== "string" || !isIsoDate(raw)) return { error: "Date opened must be a real date." };
      return { value: raw };
    }
    case "productId": {
      if (raw === undefined || raw === null || raw === "") return { value: null };
      const n = typeof raw === "string" ? Number(raw) : raw;
      if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 2_147_483_647) {
        return { error: "Product link is not valid." };
      }
      return { value: n };
    }
  }
}

function isObject(body: unknown): body is Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body);
}

/** Checks a full item (for create). Unknown fields such as userId or id are ignored, never stored. */
export function parseShelfInput(body: unknown): ParseResult<ShelfInput> {
  if (!isObject(body)) return { ok: false, errors: { name: "Send the item as a JSON object." } };
  const value: Record<string, unknown> = {};
  const errors: FieldErrors = {};
  for (const field of FIELDS) {
    const result = parseField(field, body[field]);
    if (result.error) errors[field] = result.error;
    else value[field] = result.value;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: value as ShelfInput };
}

/** Checks a partial change (for update): only the fields sent are checked and changed. */
export function parseShelfPatch(body: unknown): ParseResult<Partial<ShelfInput>> {
  if (!isObject(body)) return { ok: false, errors: { name: "Send the changes as a JSON object." } };
  const value: Record<string, unknown> = {};
  const errors: FieldErrors = {};
  for (const field of FIELDS) {
    if (!(field in body)) continue;
    const result = parseField(field, body[field]);
    if (result.error) errors[field] = result.error;
    else value[field] = result.value;
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  if (!Object.keys(value).length) return { ok: false, errors: { name: "Nothing to change." } };
  return { ok: true, value: value as Partial<ShelfInput> };
}
