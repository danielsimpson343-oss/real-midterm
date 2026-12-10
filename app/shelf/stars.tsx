/** A 1–5 rating as stars, with the number spelled out for screen readers. */
export default function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5`} title={`${rating} out of 5`}>
      <span aria-hidden="true">
        {"★".repeat(rating)}
        {"☆".repeat(5 - rating)}
      </span>
    </span>
  );
}
