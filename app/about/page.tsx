import { Lora } from "next/font/google";
import { naturePhoto } from "@/lib/nature-photos";
import PhotoCredit from "../photo-credit";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400"],
});

export default function AboutPage() {
  const valley = naturePhoto("valley", 2000, 1200);

  return (
    // The valley is a decorative background; the card carries the meaning.
    <main className="valley" style={{ backgroundImage: `url("${valley.src}")` }}>
      <section className="valley-card">
        <h1>About HYL</h1>
        <p className={lora.className} style={{ color: "var(--muted)", lineHeight: 1.7, fontSize: "1.05rem" }}>
          HYL LLC was founded on a simple belief: skin and hair care should be trustworthy, simple, and made with
          purpose. We carefully source every product we sell, so you can focus on what matters — feeling confident in
          your own skin.
        </p>
      </section>
      <PhotoCredit credit={valley.credit} className="credit credit-corner" />
    </main>
  );
}
