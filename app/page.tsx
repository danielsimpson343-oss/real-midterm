import Link from "next/link";
import { naturePhoto, type NaturePhoto } from "@/lib/nature-photos";
import { getOptionalUser } from "@/lib/session";
import PhotoCredit from "./photo-credit";

function NatureSection({
  id,
  photo,
  eyebrow,
  title,
  children,
  botanicals,
  flip = false,
}: {
  id: string;
  photo: NaturePhoto;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  botanicals: string[];
  flip?: boolean;
}) {
  const image = (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- hotlinked Unsplash photo, as Unsplash asks */}
      <img src={photo.src} alt={photo.alt} loading="lazy" />
      <figcaption>
        <PhotoCredit credit={photo.credit} />
      </figcaption>
    </figure>
  );
  return (
    <section className="nature-section" aria-labelledby={`${id}-heading`}>
      {!flip && image}
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`${id}-heading`}>{title}</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          {children}
        </p>
        <ul className="botanicals" aria-label={`What grows in ${eyebrow.toLowerCase()}`}>
          {botanicals.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
      {flip && image}
    </section>
  );
}

export default async function HomePage() {
  const user = await getOptionalUser();
  const waterfall = naturePhoto("waterfall", 1800, 1100);

  return (
    <main>
      {/* The waterfall is a decorative background; the text carries the meaning. */}
      <section className="hero" style={{ backgroundImage: `url("${waterfall.src}")` }}>
        <div>
          <p className="eyebrow">Hallelu Yahuah le&apos;olam</p>
          <h1>Straight from nature&apos;s garden</h1>
          <p>
            HYL skin and hair care is built around plants, butters and oils: shea, rosemary, lavender, aloe and more.
            Gentle care for your skin and hair, inspired by nature.
          </p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link href="/products" className="button">
              Shop the garden
            </Link>
            {user ? (
              <Link href="/shelf" className="button secondary">
                Go to my shelf
              </Link>
            ) : (
              <Link href="/sign-up" className="button secondary">
                Create a free account
              </Link>
            )}
          </div>
          <PhotoCredit credit={waterfall.credit} />
        </div>
      </section>

      <div className="nature-band">
        <NatureSection
          id="garden"
          photo={naturePhoto("garden")}
          eyebrow="The garden"
          title="Herbs grown for healing"
          botanicals={["Rosemary", "Peppermint", "Chamomile", "Aloe vera", "Calendula"]}
        >
          Our hair care starts in the herb garden. Rosemary and peppermint are long-time favorites for the scalp,
          chamomile and calendula for calm, and aloe for moisture.
        </NatureSection>

        <NatureSection
          id="grove"
          photo={naturePhoto("grove")}
          eyebrow="The grove"
          title="Butters, oils and blossoms"
          botanicals={["Shea", "Argan", "Coconut", "Hibiscus", "Lavender"]}
          flip
        >
          From the grove come the rich things: shea butter, argan and coconut oil for deep moisture, with hibiscus and
          lavender blossoms for a soft, natural scent.
        </NatureSection>

        <NatureSection
          id="flowers"
          photo={naturePhoto("flowers")}
          eyebrow="The wildflowers"
          title="Color and scent from the flowers"
          botanicals={["Rose", "Poppy", "Cornflower", "Marigold"]}
        >
          Flower waters and petals inspire the soft colors and gentle scents of our toners and body care.
        </NatureSection>

        <NatureSection
          id="herbs"
          photo={naturePhoto("herbs")}
          eyebrow="The apothecary"
          title="An old apothecary tradition"
          botanicals={["Lavender", "Sage", "Thyme", "Nettle"]}
          flip
        >
          For generations, dried herbs like lavender, sage and thyme have been steeped into oils and butters. Our care
          is inspired by that tradition.
        </NatureSection>
      </div>

      <div className="page" style={{ textAlign: "center" }}>
        <h2 style={{ fontSize: "1.8rem" }}>Keep your routine rooted</h2>
        <p className="muted" style={{ maxWidth: 620, margin: "0.5rem auto 0" }}>
          Browse our shop, then keep <strong>My Shelf</strong>: a private list of the products you own, when you opened
          them, how you rate them, and notes on what works for you.
        </p>

        <ul
          style={{
            display: "grid",
            gap: "1rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            textAlign: "left",
            marginTop: "2rem",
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

        {!user && (
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link href="/sign-up" className="button">
              Create a free account
            </Link>
            <Link href="/sign-in" className="button secondary">
              Sign in
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
