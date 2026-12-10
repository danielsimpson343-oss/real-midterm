import Link from "next/link";
import { getOptionalUser } from "@/lib/session";

export default async function HomePage() {
  const user = await getOptionalUser();

  return (
    <main className="page" style={{ textAlign: "center", paddingTop: "3rem" }}>
      <p className="muted" style={{ marginBottom: "0.25rem" }}>
        Hallelu Yahuah le&apos;olam
      </p>
      <h1 style={{ fontSize: "2.5rem" }}>HYL &mdash; Skin &amp; Hair Care, Made Simple</h1>
      <p className="muted" style={{ maxWidth: 620, margin: "1rem auto 2rem", fontSize: "1.1rem" }}>
        For anyone who wants to keep their skin and hair routine straight. Browse our shop, then keep{" "}
        <strong>My Shelf</strong>: a private list of the products you own, when you opened them, how you rate them,
        and notes on what works for you.
      </p>

      <div className="actions" style={{ justifyContent: "center" }}>
        {user ? (
          <Link href="/shelf" className="button">
            Go to my shelf
          </Link>
        ) : (
          <>
            <Link href="/sign-up" className="button">
              Create a free account
            </Link>
            <Link href="/sign-in" className="button secondary">
              Sign in
            </Link>
          </>
        )}
        <Link href="/products" className="button secondary">
          Shop all products
        </Link>
      </div>

      <ul
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          textAlign: "left",
          marginTop: "3rem",
        }}
      >
        <li className="card">
          <h3>Track what you use</h3>
          <p className="muted" style={{ margin: 0 }}>
            Add products by hand or straight from the shop with one click.
          </p>
        </li>
        <li className="card">
          <h3>Remember what works</h3>
          <p className="muted" style={{ margin: 0 }}>
            Rate each product and keep notes, so you know what to buy again.
          </p>
        </li>
        <li className="card">
          <h3>Yours alone</h3>
          <p className="muted" style={{ margin: 0 }}>
            Your shelf is private to your account. Edit or delete anything, anytime.
          </p>
        </li>
      </ul>
    </main>
  );
}
