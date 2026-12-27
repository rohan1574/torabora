"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { formatPrice, toBnDigits } from "@/lib/format";
import type { BundleRecord } from "@/lib/types";

export function AdminBundlesTab({
  bundles,
  products,
  migrationMissing,
  onReload,
  notify,
}: {
  bundles: BundleRecord[];
  products: Product[];
  migrationMissing: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [bundlePrice, setBundlePrice] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleSlug(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  const autoRegular = selectedSlugs.reduce((sum, s) => {
    const p = products.find((x) => x.slug === s);
    return sum + (p?.price ?? 0);
  }, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedSlugs.length === 0) return notify("অন্তত ১টি ঘড়ি নির্বাচন করুন।", true);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/bundles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          productSlugs: selectedSlugs,
          bundlePrice: Number(bundlePrice),
          regularPrice: Number(regularPrice) || autoRegular,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "বান্ডেল তৈরি করা যায়নি");
      notify("নতুন বান্ডেল অফার তৈরি হয়েছে!");
      setTitle("");
      setDescription("");
      setSelectedSlugs([]);
      setBundlePrice("");
      setRegularPrice("");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(b: BundleRecord) {
    try {
      const res = await fetch(`/api/admin/bundles/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !b.active }),
      });
      if (!res.ok) throw new Error("আপডেট করা যায়নি");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  async function remove(b: BundleRecord) {
    if (!confirm(`"${b.title}" বান্ডেল মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/bundles/${b.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("মুছে ফেলা যায়নি");
      notify("বান্ডেল মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Bundle offers চালু করতে Supabase <b>SQL Editor</b>-এ <code>supabase/migration_v2.sql</code> একবার <b>Run</b> দিন।
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">নতুন বান্ডেল অফার</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">অফারের নাম *</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className="admin-input" placeholder="যেমন: লিভিং রুম কম্বো" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">সংক্ষিপ্ত বিবরণ</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="admin-input" placeholder="২টি ঘড়ি একসাথে বিশেষ ছাড়ে" />
        </label>
        <div>
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">
            ঘড়ি নির্বাচন করুন ({toBnDigits(selectedSlugs.length)}টি)
          </span>
          <div className="max-h-44 space-y-1 overflow-y-auto rounded-lg border border-[var(--adm-border)] bg-[var(--adm-input)] p-2">
            {products.map((p) => (
              <label key={p.slug} className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-[var(--adm-hover)]">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedSlugs.includes(p.slug)}
                    onChange={() => toggleSlug(p.slug)}
                    className="accent-blue-500"
                  />
                  {p.name}
                </span>
                <span className="text-[var(--adm-muted)]">{formatPrice(p.price)}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">আসল মোট দাম (৳)</span>
            <input
              type="number"
              min="0"
              value={regularPrice}
              onChange={(e) => setRegularPrice(e.target.value)}
              className="admin-input"
              placeholder={String(autoRegular || 0)}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">বান্ডেল দাম (৳) *</span>
            <input
              required
              type="number"
              min="1"
              value={bundlePrice}
              onChange={(e) => setBundlePrice(e.target.value)}
              className="admin-input"
              placeholder="2500"
            />
          </label>
        </div>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "সেভ হচ্ছে…" : "বান্ডেল প্রকাশ করুন"}
        </button>
      </form>

      <div className="admin-card rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-base font-bold">সব বান্ডেল অফার ({toBnDigits(bundles.length)})</h2>
        {bundles.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">এখনো কোনো বান্ডেল অফার নেই।</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {bundles.map((b) => (
              <div key={b.id} className="flex flex-col justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold">{b.title}</p>
                    <button
                      type="button"
                      onClick={() => toggleActive(b)}
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        b.active ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-400"
                      }`}
                    >
                      {b.active ? "চালু" : "বন্ধ"}
                    </button>
                  </div>
                  {b.description && <p className="mt-1 text-xs text-[var(--adm-muted)]">{b.description}</p>}
                  <p className="mt-2 text-xs text-[var(--adm-muted)]">
                    {toBnDigits(b.productSlugs.length)}টি ঘড়ি:{" "}
                    {b.productSlugs.map((s) => products.find((p) => p.slug === s)?.name ?? s).join(", ")}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[var(--adm-border)] pt-3">
                  <div>
                    <span className="text-base font-extrabold text-emerald-400">{formatPrice(b.bundlePrice)}</span>
                    {b.regularPrice > b.bundlePrice && (
                      <span className="ml-2 text-xs text-[var(--adm-muted)] line-through">{formatPrice(b.regularPrice)}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(b)}
                    className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                  >
                    মুছুন
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
