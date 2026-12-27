"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { toBnDigits } from "@/lib/format";
import type { ReviewRecord } from "@/lib/types";

export function AdminReviewsTab({
  reviews,
  products,
  migrationMissing,
  onReload,
  notify,
}: {
  reviews: ReviewRecord[];
  products: Product[];
  migrationMissing: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const [productSlug, setProductSlug] = useState(products[0]?.slug ?? "");
  const [customerName, setCustomerName] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const list = reviews.filter((r) =>
    filter === "all" ? true : filter === "approved" ? r.approved : !r.approved,
  );

  async function addReview(e: React.FormEvent) {
    e.preventDefault();
    const target = productSlug || products[0]?.slug;
    if (!target) return notify("আগে প্রোডাক্ট যোগ করুন।", true);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: target,
          customerName,
          rating: Number(rating),
          comment,
          approved: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "সেভ করা যায়নি");
      notify("রিভিউ যোগ ও প্রকাশিত হয়েছে!");
      setCustomerName("");
      setComment("");
      setRating("5");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleApprove(r: ReviewRecord) {
    try {
      const res = await fetch(`/api/admin/reviews/${r.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !r.approved }),
      });
      if (!res.ok) throw new Error("আপডেট করা যায়নি");
      notify(!r.approved ? "রিভিউ অনুমোদিত হয়েছে!" : "রিভিউ হাইড করা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  async function remove(id: string) {
    if (!confirm("এই রিভিউটি মুছে ফেলবেন?")) return;
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("মুছে ফেলা যায়নি");
      notify("রিভিউ মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Reviews চালু করতে Supabase <b>SQL Editor</b>-এ <code>supabase/migration_v2.sql</code> একবার <b>Run</b> দিন।
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={addReview} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">নতুন রিভিউ যোগ করুন</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">ঘড়ি নির্বাচন করুন *</span>
          <select value={productSlug || products[0]?.slug || ""} onChange={(e) => setProductSlug(e.target.value)} className="admin-input">
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-2 block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">কাস্টমারের নাম *</span>
            <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="admin-input" placeholder="নাম" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">রেটিং</span>
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="admin-input">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">মন্তব্য *</span>
          <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="admin-input" placeholder="ঘড়ির মান ও ডেলিভারি সম্পর্কে রিভিউ..." />
        </label>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "সেভ হচ্ছে…" : "রিভিউ প্রকাশ করুন"}
        </button>
      </form>

      <div className="admin-card rounded-2xl p-5 lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">সব রিভিউ ({toBnDigits(reviews.length)})</h2>
          <div className="flex gap-1.5">
            {(["all", "pending", "approved"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "border border-[var(--adm-border)] text-[var(--adm-muted)] hover:bg-[var(--adm-hover)]"
                }`}
              >
                {f === "all" ? "সব" : f === "pending" ? "অনুমোদনের অপেক্ষায়" : "প্রকাশিত"}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">কোনো রিভিউ নেই।</p>
        ) : (
          <div className="space-y-3">
            {list.map((r) => {
              const p = products.find((x) => x.slug === r.productSlug);
              return (
                <div key={r.id} className="rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {r.customerName}{" "}
                        <span className="ml-1 text-amber-400">{"★".repeat(r.rating)}</span>
                      </p>
                      <p className="text-xs text-[var(--adm-muted)]">{p?.name ?? r.productSlug}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleApprove(r)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          r.approved
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {r.approved ? "প্রকাশিত (হাইড করুন)" : "অনুমোদন দিন"}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r.id)}
                        className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                      >
                        মুছুন
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-[var(--adm-text)]/90">{r.comment}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
