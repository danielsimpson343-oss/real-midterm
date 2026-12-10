import { shelfApi } from "@/lib/shelf";

type Context = { params: Promise<{ id: string }> };

/** GET /api/shelf/:id — one of the signed-in user's items. */
export async function GET(request: Request, { params }: Context) {
  return shelfApi.get(request, (await params).id);
}

/** PATCH /api/shelf/:id — change some fields of one of the user's items. */
export async function PATCH(request: Request, { params }: Context) {
  return shelfApi.update(request, (await params).id);
}

/** DELETE /api/shelf/:id — remove one of the user's items. */
export async function DELETE(request: Request, { params }: Context) {
  return shelfApi.remove(request, (await params).id);
}
