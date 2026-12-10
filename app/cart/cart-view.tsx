"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { cartStore, parseStoredCart, removeLine, setQuantity } from "@/lib/cart";
import type { CatalogProduct } from "@/lib/catalog";
import { formatCents, orderClient } from "@/lib/order-client";
import { MAX_QUANTITY } from "@/lib/order-validation";
import ProductImage from "../products/product-image";

type Info = { status: "ok"; product: CatalogProduct } | { status: "gone" };

/** The cart, with current prices from our own API, and a demo checkout. */
export default function CartView({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const raw = useSyncExternalStore(cartStore.subscribe, cartStore.raw, () => null);
  const cart = useMemo(() => (raw === null ? null : parseStoredCart(raw)), [raw]);
  const [info, setInfo] = useState<Record<string, Info>>({});
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Look up any product in the cart we haven't loaded yet.
  const missing = (cart ?? []).map((l) => l.slug).filter((slug) => !info[slug]);
  const missingKey = missing.join(",");
  useEffect(() => {
    if (!missingKey) return;
    let cancelled = false;
    Promise.all(
      missingKey.split(",").map(async (slug): Promise<[string, Info]> => {
        const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
        if (res.status === 404) return [slug, { status: "gone" }];
        if (!res.ok) throw new Error("Couldn't load your cart. Try again in a moment.");
        return [slug, { status: "ok", product: (await res.json()).product }];
      }),
    )
      .then((entries) => {
        if (!cancelled) setInfo((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [missingKey]);

  if (cart === null) return <p className="muted">Loading your cart…</p>;
  if (!cart.length)
    return (
      <div className="empty">
        <p>
          <strong>Your cart is empty.</strong>
        </p>
        <p className="muted">Open any HYL product in the shop and choose “Add to cart”.</p>
        <Link href="/products" className="button">
          Browse the shop
        </Link>
      </div>
    );

  const ready = cart.every((l) => info[l.slug]);
  const gone = cart.filter((l) => info[l.slug]?.status === "gone");
  const subtotal = cart.reduce((sum, l) => {
    const i = info[l.slug];
    return i?.status === "ok" ? sum + Math.round(i.product.price * 100) * l.quantity : sum;
  }, 0);

  const update = (slug: string, quantity: number) => cartStore.write(setQuantity(cart, slug, quantity));

  async function placeOrder() {
    if (!cart) return;
    setPlacing(true);
    setError(null);
    const result = await orderClient.place(cart);
    if (!result.ok) {
      setPlacing(false);
      setError(result.error);
      return;
    }
    cartStore.clear();
    router.push(`/orders/${result.data.order.id}?placed=1`);
    router.refresh();
  }

  return (
    <>
      <ul className="cart-lines" aria-label="Products in your cart">
        {cart.map((line) => {
          const i = info[line.slug];
          if (!i)
            return (
              <li key={line.slug} className="cart-line muted">
                Loading…
              </li>
            );
          if (i.status === "gone")
            return (
              <li key={line.slug} className="cart-line">
                <span>
                  <strong>{line.slug}</strong> is no longer sold.
                </span>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => cartStore.write(removeLine(cart, line.slug))}
                >
                  Remove
                </button>
              </li>
            );
          const p = i.product;
          const lineCents = Math.round(p.price * 100) * line.quantity;
          return (
            <li key={line.slug} className="cart-line">
              <div className="cart-thumb">
                <ProductImage name={p.name} thumbnail={p.thumbnail} category={p.category} />
              </div>
              <div className="cart-name">
                <Link href={p.href}>{p.name}</Link>
                <p className="muted" style={{ margin: 0 }}>
                  {formatCents(Math.round(p.price * 100))} each
                </p>
              </div>
              <label className="cart-qty">
                <span className="visually-hidden">Quantity of {p.name}</span>
                <select value={line.quantity} onChange={(e) => update(line.slug, Number(e.target.value))}>
                  {Array.from({ length: MAX_QUANTITY }, (_, n) => n + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <strong className="cart-price">{formatCents(lineCents)}</strong>
              <button type="button" className="link-button" onClick={() => update(line.slug, 0)}>
                Remove<span className="visually-hidden"> {p.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="cart-summary">
        <p>
          Subtotal: <strong>{ready ? formatCents(subtotal) : "…"}</strong>
        </p>
        <p className="muted" style={{ fontSize: "0.9rem" }}>
          This is a demo store: placing an order saves it to your account, but takes no payment and ships nothing.
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {signedIn ? (
          <button type="button" className="button" onClick={placeOrder} disabled={placing || !ready || gone.length > 0}>
            {placing ? "Placing your order…" : "Place order"}
          </button>
        ) : (
          <Link href="/sign-in?next=%2Fcart" className="button">
            Sign in to check out
          </Link>
        )}
        {gone.length > 0 && <p className="muted">Remove the products that are no longer sold to check out.</p>}
      </div>
    </>
  );
}
