"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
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
    if (!target) return notify("Please add a product first.", true);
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
      if (!res.ok) throw new Error(data.error ?? "Could not save review");
      notify("Review added and published!");
      setCustomerName("");
      setComment("");
      setRating("5");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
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
      if (!res.ok) throw new Error("Could not update review");
      notify(!r.approved ? "Review approved!" : "Review hidden.");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this review?")) return;
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete review");
      notify("Review deleted.");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        To enable Reviews, run <code>supabase/migration_v2.sql</code> once in Supabase <b>SQL Editor</b>.
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={addReview} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">Add Review</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Product *</span>
          <select value={productSlug || products[0]?.slug || ""} onChange={(e) => setProductSlug(e.target.value)} className="admin-input">
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-2 block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Customer Name *</span>
            <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="admin-input" placeholder="Name" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Rating</span>
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="admin-input">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Comment *</span>
          <textarea required rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="admin-input" placeholder="Write customer review..." />
        </label>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "Saving…" : "Publish Review"}
        </button>
      </form>

      <div className="admin-card rounded-2xl p-5 lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">All Reviews ({reviews.length})</h2>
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
                {f === "all" ? "All" : f === "pending" ? "Pending" : "Approved"}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">No reviews found.</p>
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
                        {r.approved ? "Approved (Hide)" : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r.id)}
                        className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                      >
                        Delete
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
