"use client";

import { useState } from "react";
import { submitReview } from "@/lib/actions/reviews";

export function ReviewForm({ productId }: { productId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await submitReview(productId, { rating, comment });
    setBusy(false);
    if (res.ok) setDone(true);
    else setError(res.error ?? "Could not save your review");
  }

  if (done) {
    return <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">Thanks — your review has been saved.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3 rounded-xl border bg-white p-4">
      <h3 className="font-semibold">Write a review</h3>
      <div>
        <label className="text-sm font-medium">Rating</label>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              className={`text-2xl ${n <= rating ? "text-amber-400" : "text-slate-300"}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="review-comment" className="text-sm font-medium">Your review</label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          required
          minLength={5}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-brand-500"
          placeholder="How was the product?"
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:bg-slate-300">
        {busy ? "Saving…" : "Submit review"}
      </button>
    </form>
  );
}
