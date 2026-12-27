"use client";

import { useState } from "react";
import type { ClockVariant } from "@/data/products";
import { toBnDigits } from "@/lib/format";
import { CLOCK_VARIANTS, type BannerRecord } from "@/lib/types";
import { ClockVisual } from "@/components/ClockVisual";

export function AdminBannersTab({
  banners,
  migrationMissing,
  onReload,
  notify,
}: {
  banners: BannerRecord[];
  migrationMissing: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [badge, setBadge] = useState("প্রিমিয়াম কালেকশন · ক্যাশ অন ডেলিভারি");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("এখনই দেখুন");
  const [ctaHref, setCtaHref] = useState("/shop");
  const [bg, setBg] = useState("linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)");
  const [image, setImage] = useState("");
  const [variant, setVariant] = useState<ClockVariant>("wall-roman");
  const [sortOrder, setSortOrder] = useState("0");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function uploadImage(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আপলোড ব্যর্থ");
      setImage(data.url);
      notify("ব্যানার ছবি আপলোড হয়েছে!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "আপলোড ব্যর্থ", true);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          badge,
          title,
          subtitle,
          ctaText,
          ctaHref,
          bg,
          image: image || null,
          variant,
          sortOrder: Number(sortOrder) || 0,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ব্যানার সেভ করা যায়নি");
      notify("নতুন ব্যানার যোগ হয়েছে!");
      setTitle("");
      setSubtitle("");
      setImage("");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(b: BannerRecord) {
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, {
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

  async function remove(b: BannerRecord) {
    if (!confirm(`"${b.title}" ব্যানার মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/banners/${b.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("মুছে ফেলা যায়নি");
      notify("ব্যানার মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Banners চালু করতে Supabase <b>SQL Editor</b>-এ <code>supabase/migration_v2.sql</code> একবার <b>Run</b> দিন।
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">নতুন হোম ব্যানার</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">ব্যাজ টেক্সট</span>
          <input value={badge} onChange={(e) => setBadge(e.target.value)} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">শিরোনাম *</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} className="admin-input" placeholder="ঈদ স্পেশাল ঘড়ি অফার!" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">উপ-শিরোনাম</span>
          <textarea rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="admin-input" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">বাটন টেক্সট</span>
            <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="admin-input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">বাটন লিংক</span>
            <input value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} className="admin-input" placeholder="/shop" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ঘড়ির স্টাইল (ছবি না দিলে)</span>
            <select value={variant} onChange={(e) => setVariant(e.target.value as ClockVariant)} className="admin-input">
              {CLOCK_VARIANTS.map((v) => (
                <option key={v.value} value={v.value}>{v.label}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ক্রম</span>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="admin-input" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">ব্যাকগ্রাউন্ড CSS (gradient/color)</span>
          <input value={bg} onChange={(e) => setBg(e.target.value)} className="admin-input font-mono text-xs" />
        </label>
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--adm-muted)]">ব্যানার ছবি আপলোড (ঐচ্ছিক)</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadImage(f);
            }}
            className="block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
          />
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="banner preview" className="h-20 w-full rounded-lg object-cover" />
          )}
        </div>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "সেভ হচ্ছে…" : "ব্যানার যোগ করুন"}
        </button>
      </form>

      <div className="admin-card rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-base font-bold">স্লাইডার ব্যানার ({toBnDigits(banners.length)})</h2>
        {banners.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">
            কোনো কাস্টম ব্যানার যোগ না করলে হোমপেজে ডিফল্ট ৩টি ব্যানার দেখাবে।
          </p>
        ) : (
          <div className="space-y-3">
            {banners.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-xl p-5 text-white"
                style={{ background: b.bg }}
              >
                <div className="max-w-md flex-1">
                  {b.badge && <span className="text-[11px] opacity-80">{b.badge}</span>}
                  <p className="text-lg font-bold">{b.title}</p>
                  {b.subtitle && <p className="text-xs opacity-85">{b.subtitle}</p>}
                  <p className="mt-1.5 font-mono text-[11px] text-amber-200">
                    {b.ctaText} → {b.ctaHref}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0">
                    {b.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={b.image} alt={b.title} className="h-16 w-16 rounded-lg object-cover" />
                    ) : (
                      <ClockVisual variant={b.variant} dialColor={b.dialColor} frameColor={b.frameColor} handColor={b.handColor} />
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleActive(b)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        b.active ? "bg-emerald-500 text-zinc-950" : "bg-white/20 text-white"
                      }`}
                    >
                      {b.active ? "চালু" : "বন্ধ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(b)}
                      className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
