import Link from "next/link";
import { getOptionalUser } from "@/lib/session";
import CartLink from "./cart-link";
import SignOutButton from "./sign-out-button";

export default async function Nav() {
  const user = await getOptionalUser();

  return (
    <nav className="nav">
      <Link href="/" className="nav-brand">
        HYL
      </Link>
      <Link href="/products">Shop</Link>
      <Link href="/about">About</Link>
      <CartLink />
      {user ? (
        <>
          <Link href="/shelf">My Shelf</Link>
          <Link href="/orders">My Orders</Link>
          <SignOutButton />
        </>
      ) : (
        <>
          <Link href="/sign-in">Sign in</Link>
          <Link href="/sign-up" className="nav-cta">
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}
