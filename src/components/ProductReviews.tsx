"use client";

import { useState } from "react";
import type { ReviewRecord } from "@/lib/types";

export function ProductReviews({
  productSlug,
  initialReviews,
}: {
  productSlug: string;
  initialReviews: ReviewRecord[];
}) {
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; err?: boolean } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug, customerName, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not submit review");
      setFeedback({ msg: data.message ?? "Thank you! Your review has been submitted." });
      setCustomerName("");
      setComment("");
      setRating(5);
    } catch (err) {
      setFeedback({ msg: err instanceof Error ? err.message : "Something went wrong", err: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reviews" className="container-x py-6">
      <div className="grid gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="mb-4 border-b pb-2 text-lg font-bold text-ink">
            ⭐ Customer Reviews ({initialReviews.length})
          </h2>
          {initialReviews.length === 0 ? (
            <p className="py-6 text-sm text-stone-500">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            <div className="space-y-4">
              {initialReviews.map((r) => (
                <article key={r.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-ink">{r.customerName}</p>
                    <span className="text-sm text-amber-500">
                      {"★".repeat(r.rating)}
                      <span className="text-stone-300">{"★".repeat(5 - r.rating)}</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-700">{r.comment}</p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {new Date(r.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="h-fit space-y-3 rounded-xl border border-stone-200 bg-brand-light p-4">
          <h3 className="font-bold text-ink">Write a Review</h3>
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          />
          <div>
            <span className="mb-1 block text-xs font-semibold text-stone-600">Your Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} stars`}
                  className={`text-2xl leading-none transition ${
                    n <= rating ? "text-amber-500" : "text-stone-300 hover:text-amber-300"
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-xs text-stone-600">{rating}/5</span>
            </div>
          </div>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          />
          {feedback && (
            <p className={`rounded-md p-2 text-xs ${feedback.err ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}>
              {feedback.msg}
            </p>
          )}
          <button
            disabled={submitting}
            className="w-full rounded-md bg-ink py-2.5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit Review"}
          </button>
        </form>
      </div>
    </section>
  );
}
