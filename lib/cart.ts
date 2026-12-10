import { MAX_QUANTITY, type CartLine } from "./order-validation";

/**
 * The shopping cart: a list of { slug, quantity } kept in the browser's
 * localStorage, so it works before you sign in and survives a reload. It holds
 * no prices: the cart page shows current prices from our API, and checkout
 * prices everything again on the server.
 */

const KEY = "hyl-cart";
export const CART_EVENT = "hyl-cart-change";

const clamp = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.floor(n)));

/** Adds `quantity` of a product, merging with a line already in the cart. */
export function addLine(cart: CartLine[], slug: string, quantity = 1): CartLine[] {
  const existing = cart.find((l) => l.slug === slug);
  if (existing) return cart.map((l) => (l.slug === slug ? { ...l, quantity: clamp(l.quantity + quantity) } : l));
  return [...cart, { slug, quantity: clamp(quantity) }];
}

/** Sets a line's quantity; 0 or less removes it. */
export function setQuantity(cart: CartLine[], slug: string, quantity: number): CartLine[] {
  if (quantity <= 0) return removeLine(cart, slug);
  return cart.map((l) => (l.slug === slug ? { ...l, quantity: clamp(quantity) } : l));
}

export function removeLine(cart: CartLine[], slug: string): CartLine[] {
  return cart.filter((l) => l.slug !== slug);
}

export function itemCount(cart: CartLine[]): number {
  return cart.reduce((n, l) => n + l.quantity, 0);
}

/** Reads a stored cart, dropping anything that isn't a valid line. */
export function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((l) =>
      l && typeof l.slug === "string" && Number.isInteger(l.quantity) && l.quantity > 0
        ? [{ slug: l.slug, quantity: clamp(l.quantity) }]
        : [],
    );
  } catch {
    return [];
  }
}

/** Browser-only: the cart in localStorage. */
export const cartStore = {
  /** The stored text, as-is: a stable value for React's useSyncExternalStore. */
  raw(): string {
    return window.localStorage.getItem(KEY) ?? "";
  },
  read(): CartLine[] {
    return parseStoredCart(window.localStorage.getItem(KEY));
  },
  subscribe(onChange: () => void) {
    window.addEventListener(CART_EVENT, onChange);
    window.addEventListener("storage", onChange); // another tab changed the cart
    return () => {
      window.removeEventListener(CART_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  },
  write(cart: CartLine[]) {
    window.localStorage.setItem(KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event(CART_EVENT));
  },
  clear() {
    this.write([]);
  },
};
