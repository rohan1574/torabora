"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReviewRecord } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function StoreReviewsSection({
  reviews,
  showForm = true,
  compact = false,
}: {
  reviews: ReviewRecord[];
  showForm?: boolean;
  compact?: boolean;
}) {
  const { products } = useStore();
  const [productSlug, setProductSlug] = useState(products[0]?.slug ?? "");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; err?: boolean } | null>(null);

  const visibleReviews = compact ? reviews.slice(0, 6) : reviews;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const targetSlug = productSlug || products[0]?.slug;
    if (!targetSlug) {
      setFeedback({ msg: "Please select a product.", err: true });
      return;
    }
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug: targetSlug, customerName, rating, comment }),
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
    <section className="container-x py-8">
      <div className="mb-5 flex items-center justify-between border-b-2 border-stone-200">
        <h2 className="-mb-0.5 border-b-2 border-brand pb-2 text-xl font-bold text-ink sm:text-2xl">
          ⭐ Customer Reviews
        </h2>
        {compact && (
          <Link href="/reviews" className="pb-2 text-sm font-semibold text-brand-dark hover:underline">
            Write a Review →
          </Link>
        )}
      </div>

      <div className={`grid gap-6 ${showForm ? "lg:grid-cols-3" : ""}`}>
        <div className={showForm ? "lg:col-span-2" : ""}>
          {visibleReviews.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
              No reviews yet. Be the first customer to share your experience!
            </div>
          ) : (
            <div className={`grid gap-4 ${compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
              {visibleReviews.map((r) => {
                const product = products.find((p) => p.slug === r.productSlug);
                return (
                  <article key={r.id} className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-ink">{r.customerName}</p>
                        <span className="text-sm text-amber-500">
                          {"★".repeat(r.rating)}
                          <span className="text-stone-300">{"★".repeat(5 - r.rating)}</span>
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-stone-700">{r.comment}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t pt-2.5 text-xs text-stone-500">
                      {product ? (
                        <Link href={`/product/${product.slug}`} className="truncate font-medium text-brand-dark hover:underline">
                          {product.name}
                        </Link>
                      ) : (
                        <span className="truncate">{r.productSlug}</span>
                      )}
                      <span className="shrink-0">{new Date(r.createdAt).toLocaleDateString("en-GB")}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {showForm && (
          <form onSubmit={submit} className="h-fit space-y-3 rounded-2xl border border-brand/30 bg-brand-light p-5 shadow-sm">
            <h3 className="text-lg font-bold text-ink">Share Your Review</h3>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-600">Select Product *</span>
              <select
                required
                value={productSlug || products[0]?.slug || ""}
                onChange={(e) => setProductSlug(e.target.value)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              >
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-600">Your Name *</span>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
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
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-stone-600">Your Review *</span>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about product quality, delivery & packaging..."
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </label>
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
        )}
      </div>
    </section>
  );
}
