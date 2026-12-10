import Link from "next/link";
import { UNSPLASH_URL } from "@/lib/hyl-photos";

export default function Footer() {
  return (
    <footer className="footer">
      <nav aria-label="Footer" className="footer-links">
        <Link href="/products">Shop</Link>
        <Link href="/about">About</Link>
        <Link href="/shelf">My Shelf</Link>
      </nav>
      <p>© {new Date().getFullYear()} HYL LLC · Straight from nature&apos;s garden</p>
      <p className="footer-note">
        Nature and product photos from{" "}
        <a href={UNSPLASH_URL} target="_blank" rel="noreferrer">
          Unsplash
        </a>
        , credited on each page.
      </p>
    </footer>
  );
}
