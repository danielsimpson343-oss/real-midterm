import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

export type CurrentUser = { id: number; name: string; email: string };

/** The signed-in user, or null when there's no valid session. Cached per request. */
export const getOptionalUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id: Number(id), name, email };
});

/** The signed-in user, or a redirect to /sign-in that comes back to `next`. */
export async function requireUser(next = "/shelf"): Promise<CurrentUser> {
  const user = await getOptionalUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return user;
}

/** For API route handlers: the signed-in user from the request's cookies, or null. */
export async function getApiUser(request: Request): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id: Number(id), name, email };
}
