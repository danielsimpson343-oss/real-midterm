import { requireUser } from "@/lib/session";

/**
 * Every /shelf page needs an account. The proxy already redirects visitors
 * with no session cookie; this is the real check against the database.
 */
export default async function ShelfLayout({ children }: LayoutProps<"/shelf">) {
  await requireUser();
  return children;
}
