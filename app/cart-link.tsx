"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { cartStore, itemCount, parseStoredCart } from "@/lib/cart";

/** "Cart (3)" in the nav, kept up to date as the cart changes. */
export default function CartLink() {
  const raw = useSyncExternalStore(cartStore.subscribe, cartStore.raw, () => "");
  const count = itemCount(parseStoredCart(raw));
  return (
    <Link href="/cart" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      Cart{count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
