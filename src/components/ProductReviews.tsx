"use client";

import { useState } from "react";
import { toBnDigits } from "@/lib/format";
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
      if (!res.ok) throw new Error(data.error ?? "রিভিউ জমা দেওয়া যায়নি");
      setFeedback({ msg: data.message ?? "ধন্যবাদ! রিভিউ জমা হয়েছে।" });
      setCustomerName("");
      setComment("");
      setRating(5);
    } catch (err) {
      setFeedback({ msg: err instanceof Error ? err.message : "সমস্যা হয়েছে", err: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container-x py-6">
      <div className="grid gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="mb-4 border-b pb-2 text-lg font-bold text-ink">
            ⭐ কাস্টমার রিভিউ ({toBnDigits(initialReviews.length)})
          </h2>
          {initialReviews.length === 0 ? (
            <p className="py-6 text-sm text-stone-500">
              এখনো কোনো রিভিউ নেই। আপনি প্রথম রিভিউ দিন!
            </p>
          ) : (
            <div className="space-y-4">
              {initialReviews.map((r) => (
                <article key={r.id} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-ink">{r.customerName}</p>
                    <span className="text-sm text-amber-500">{"★".repeat(r.rating)}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-700">{r.comment}</p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {new Date(r.createdAt).toLocaleDateString("bn-BD")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="h-fit space-y-3 rounded-xl border border-stone-200 bg-brand-light p-4">
          <h3 className="font-bold text-ink">আপনার রিভিউ লিখুন</h3>
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="আপনার নাম"
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{toBnDigits(n)} স্টার {"★".repeat(n)}</option>
            ))}
          </select>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="ঘড়িটি কেমন লেগেছে লিখুন..."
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
            {submitting ? "পাঠানো হচ্ছে…" : "রিভিউ জমা দিন"}
          </button>
        </form>
      </div>
    </section>
  );
}
