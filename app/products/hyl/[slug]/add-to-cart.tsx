"use client";

import Link from "next/link";
import { useState } from "react";
import { addLine, cartStore } from "@/lib/cart";

/** Adds one of this product to the cart, then offers a link to it. */
export default function AddToCart({ slug }: { slug: string }) {
  const [added, setAdded] = useState(0);

  function add() {
    cartStore.write(addLine(cartStore.read(), slug));
    setAdded((n) => n + 1);
  }

  return (
    <>
      <button type="button" className="button" onClick={add}>
        Add to cart
      </button>
      {added > 0 && (
        <span role="status" className="muted" style={{ margin: 0 }}>
          ✓ Added{added > 1 ? ` (${added})` : ""} · <Link href="/cart">View cart</Link>
        </span>
      )}
    </>
  );
}
