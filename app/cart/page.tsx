import type { Metadata } from "next";
import { getOptionalUser } from "@/lib/session";
import CartView from "./cart-view";

export const metadata: Metadata = { title: "Cart · HYL" };

/** Anyone can fill a cart; checking out needs an account. */
export default async function CartPage() {
  const user = await getOptionalUser();
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <h1>Your cart</h1>
      <CartView signedIn={Boolean(user)} />
    </main>
  );
}
