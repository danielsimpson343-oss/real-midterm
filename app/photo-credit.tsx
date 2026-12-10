import { UNSPLASH_URL, type PhotoCredit as Credit } from "@/lib/hyl-photos";

/** "Photo by <name> on Unsplash", as the Unsplash License asks. */
export default function PhotoCredit({ credit, className = "credit" }: { credit: Credit; className?: string }) {
  return (
    <p className={className}>
      Photo by{" "}
      <a href={credit.url} target="_blank" rel="noreferrer">
        {credit.name}
      </a>{" "}
      on{" "}
      <a href={UNSPLASH_URL} target="_blank" rel="noreferrer">
        Unsplash
      </a>
    </p>
  );
}
