import { shelfApi } from "@/lib/shelf";

/** GET /api/shelf — the signed-in user's items. */
export function GET(request: Request) {
  return shelfApi.list(request);
}

/** POST /api/shelf — add an item to the signed-in user's shelf. */
export function POST(request: Request) {
  return shelfApi.create(request);
}
