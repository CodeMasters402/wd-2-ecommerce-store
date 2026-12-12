export function RatingStars({ rating, size = "md" }: { rating: number; size?: "sm" | "md" }) {
  const full = Math.round(rating);
  const cls = size === "sm" ? "text-sm" : "text-base";
  return (
    <span className={`tracking-tight ${cls}`} aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? "text-amber-400" : "text-slate-300"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function averageRating(reviews: { rating: number }[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}
