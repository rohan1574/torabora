"use client";

import { useState } from "react";
import type { Category, ClockVariant, Product } from "@/data/products";
import { formatPrice, toBnDigits } from "@/lib/format";
import { CLOCK_VARIANTS } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";

type FormState = {
  slug: string;
  name: string;
  category: string;
  price: string;
  oldPrice: string;
  unit: string;
  emoji: string;
  variant: ClockVariant;
  dialColor: string;
  frameColor: string;
  handColor: string;
  bg: string;
  image: string;
  stock: boolean;
  featured: boolean;
  bestSeller: boolean;
  warranty: string;
  movement: string;
  material: string;
  shortDesc: string;
  descriptionText: string;
  featuresText: string;
};

function emptyForm(defaultCategory: string): FormState {
  return {
    slug: "",
    name: "",
    category: defaultCategory,
    price: "",
    oldPrice: "",
    unit: "১২ ইঞ্চি",
    emoji: "🕰️",
    variant: "wall-minimal",
    dialColor: "#171717",
    frameColor: "#C59B27",
    handColor: "#F3D37A",
    bg: "linear-gradient(135deg,#262522,#0f0f0e)",
    image: "",
    stock: true,
    featured: false,
    bestSeller: false,
    warranty: "১ বছরের মেশিন ওয়ারেন্টি",
    movement: "সাইলেন্ট সুইপ কোয়ার্টজ",
    material: "মেটাল ফ্রেম ও গ্লাস",
    shortDesc: "",
    descriptionText: "",
    featuresText: "",
  };
}

export function AdminProductsTab({
  products,
  categories,
  dbConfigured,
  onReload,
  notify,
}: {
  products: Product[];
  categories: Category[];
  dbConfigured: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() => emptyForm(categories[0]?.slug ?? "wall-clock"));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = products.filter((p) => {
    const okCat = catFilter === "all" || p.category === catFilter;
    const q = search.trim().toLowerCase();
    const okQ = !q || `${p.name} ${p.slug} ${p.unit}`.toLowerCase().includes(q);
    return okCat && okQ;
  });

  function openNew() {
    setEditingSlug(null);
    setForm(emptyForm(categories[0]?.slug ?? ""));
    setFormOpen(true);
  }

  function openEdit(p: Product) {
    setEditingSlug(p.slug);
    setForm({
      slug: p.slug,
      name: p.name,
      category: p.category,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      unit: p.unit,
      emoji: p.emoji,
      variant: p.variant,
      dialColor: p.dialColor,
      frameColor: p.frameColor,
      handColor: p.handColor,
      bg: p.bg,
      image: p.image ?? "",
      stock: p.stock,
      featured: Boolean(p.featured),
      bestSeller: Boolean(p.bestSeller),
      warranty: p.warranty,
      movement: p.movement,
      material: p.material,
      shortDesc: p.shortDesc,
      descriptionText: p.description.join("\n"),
      featuresText: p.features.join("\n"),
    });
    setFormOpen(true);
  }

  async function uploadImage(file: File) {
    if (!dbConfigured) return notify("আগে Supabase সেটআপ করুন।", true);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আপলোড ব্যর্থ");
      setForm((prev) => ({ ...prev, image: data.url }));
      notify("ছবি আপলোড সফল হয়েছে!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "আপলোড ব্যর্থ", true);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConfigured) return notify("আগে Supabase সেটআপ করুন।", true);
    if (!form.category) return notify("আগে একটি ক্যাটাগরি তৈরি করুন।", true);
    setSaving(true);
    try {
      const payload = {
        slug: editingSlug ? undefined : form.slug.trim() || undefined,
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        oldPrice: form.oldPrice.trim() ? Number(form.oldPrice) : null,
        unit: form.unit.trim(),
        emoji: form.emoji.trim() || "🕰️",
        variant: form.variant,
        dialColor: form.dialColor,
        frameColor: form.frameColor,
        handColor: form.handColor,
        bg: form.bg,
        image: form.image.trim() || null,
        stock: form.stock,
        featured: form.featured,
        bestSeller: form.bestSeller,
        warranty: form.warranty.trim(),
        movement: form.movement.trim(),
        material: form.material.trim(),
        shortDesc: form.shortDesc.trim(),
        description: form.descriptionText.split("\n").map((s) => s.trim()).filter(Boolean),
        features: form.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
      };
      const url = editingSlug
        ? `/api/admin/products/${encodeURIComponent(editingSlug)}`
        : "/api/admin/products";
      const res = await fetch(url, {
        method: editingSlug ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "সেভ করা যায়নি");
      notify(editingSlug ? "ঘড়ি আপডেট হয়েছে!" : "নতুন ঘড়ি যোগ হয়েছে!");
      setFormOpen(false);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStock(p: Product) {
    if (!dbConfigured) return notify("আগে Supabase সেটআপ করুন।", true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: !p.stock }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আপডেট করা যায়নি");
      notify(!p.stock ? "স্টকে আনা হয়েছে।" : "স্টক আউট করা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  async function remove(p: Product) {
    if (!confirm(`"${p.name}" ঘড়িটি মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.slug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "মুছে ফেলা যায়নি");
      notify("ঘড়ি মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  return (
    <div className="space-y-4">
      <div className="admin-card flex flex-wrap items-center gap-2 rounded-2xl p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ঘড়ি খুঁজুন…"
          className="admin-input min-w-[180px] flex-1"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-input)] px-3 py-2 text-sm text-[var(--adm-text)] outline-none"
        >
          <option value="all">সব ক্যাটাগরি</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={openNew}
          disabled={!dbConfigured}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          + নতুন ঘড়ি যোগ করুন
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className="admin-card space-y-4 rounded-2xl border-blue-500/50 p-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-3">
            <h2 className="text-lg font-bold">
              {editingSlug ? "ঘড়ি এডিট করুন" : "নতুন ঘড়ি যোগ করুন"}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="text-sm text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
              বন্ধ করুন ✕
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">ঘড়ির নাম *</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="admin-input" placeholder="যেমন: রয়্যাল গোল্ড ওয়াল ক্লক" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">ক্যাটাগরি *</span>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="admin-input">
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.emoji} {c.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">দাম (টাকা) *</span>
              <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">পুরানো দাম (ছাড় দেখাতে)</span>
              <input type="number" min="0" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">সাইজ / ডাইমেনশন</span>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="admin-input" placeholder="১৪ ইঞ্চি" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">মুভমেন্ট</span>
              <input value={form.movement} onChange={(e) => setForm({ ...form, movement: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">ম্যাটেরিয়াল</span>
              <input value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">ওয়ারেন্টি</span>
              <input value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">URL Slug (ঐচ্ছিক, ইংরেজি)</span>
              <input
                disabled={Boolean(editingSlug)}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="admin-input disabled:opacity-50"
                placeholder="royal-gold-clock"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">ছোট বিবরণ</span>
              <input value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} className="admin-input" placeholder="১ লাইনের সংক্ষিপ্ত বিবরণ" />
            </label>
          </div>

          <div className="grid gap-4 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-bold">📸 ঘড়ির আসল ছবি আপলোড (Supabase Storage)</p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadImage(file);
                }}
                className="block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
              />
              {uploading && <p className="text-xs text-blue-400">আপলোড হচ্ছে…</p>}
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="admin-input"
                placeholder="অথবা ছবির URL দিন (খালি রাখলে SVG ঘড়ি দেখাবে)"
              />
              {form.image && (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.image} alt="preview" className="h-16 w-16 rounded-md border border-[var(--adm-border)] object-cover" />
                  <button type="button" onClick={() => setForm({ ...form, image: "" })} className="text-xs text-rose-400 hover:underline">
                    ছবি সরান
                  </button>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold">🎨 ছবি না থাকলে SVG ঘড়ির স্টাইল</p>
              <select
                value={form.variant}
                onChange={(e) => setForm({ ...form, variant: e.target.value as ClockVariant })}
                className="admin-input"
              >
                {CLOCK_VARIANTS.map((v) => (
                  <option key={v.value} value={v.value}>{v.label}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <label className="text-[11px] text-[var(--adm-muted)]">
                  ডায়াল
                  <input type="color" value={form.dialColor} onChange={(e) => setForm({ ...form, dialColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
                <label className="text-[11px] text-[var(--adm-muted)]">
                  ফ্রেম
                  <input type="color" value={form.frameColor} onChange={(e) => setForm({ ...form, frameColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
                <label className="text-[11px] text-[var(--adm-muted)]">
                  কাঁটা
                  <input type="color" value={form.handColor} onChange={(e) => setForm({ ...form, handColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">বিস্তারিত বিবরণ (প্রতি লাইনে ১টি প্যারাগ্রাফ)</span>
              <textarea rows={3} value={form.descriptionText} onChange={(e) => setForm({ ...form, descriptionText: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">বিশেষ বৈশিষ্ট্য (প্রতি লাইনে ১টি পয়েন্ট)</span>
              <textarea rows={3} value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} className="admin-input" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.checked })} className="accent-blue-500" />
              স্টকে আছে
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-blue-500" />
              জনপ্রিয় কালেকশন
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.bestSeller} onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })} className="accent-blue-500" />
              বেস্ট সেলার
            </label>
          </div>

          <div className="flex gap-2">
            <button disabled={saving} className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
              {saving ? "সেভ হচ্ছে…" : editingSlug ? "পরিবর্তন সেভ করুন" : "ঘড়ি প্রকাশ করুন"}
            </button>
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-[var(--adm-border)] px-4 py-2.5 text-sm hover:bg-[var(--adm-hover)]">
              বাতিল
            </button>
          </div>
        </form>
      )}

      <div className="admin-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-card-soft)] text-xs text-[var(--adm-muted)]">
            <tr>
              <th className="p-3">ঘড়ি</th>
              <th className="p-3">ক্যাটাগরি</th>
              <th className="p-3">দাম</th>
              <th className="p-3">স্টক</th>
              <th className="p-3 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--adm-border)]">
            {filtered.map((p) => {
              const cat = categories.find((c) => c.slug === p.category);
              return (
                <tr key={p.slug} className="hover:bg-[var(--adm-hover)]">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md">
                        <ProductImage product={p} size="sm" />
                      </div>
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-[var(--adm-muted)]">
                          {p.unit} {p.bestSeller ? "· 🔥 বেস্ট" : ""} {p.featured ? "· ⭐ জনপ্রিয়" : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-xs">{cat ? `${cat.emoji} ${cat.name}` : p.category}</td>
                  <td className="p-3">
                    <span className="font-bold">{formatPrice(p.price)}</span>
                    {p.oldPrice && (
                      <span className="ml-1.5 text-xs text-[var(--adm-muted)] line-through">{formatPrice(p.oldPrice)}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => toggleStock(p)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.stock ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {p.stock ? "স্টকে আছে" : "স্টক আউট"}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-card)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--adm-hover)]"
                      >
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p)}
                        className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                      >
                        মুছুন
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--adm-muted)]">
                  কোনো ঘড়ি পাওয়া যায়নি (মোট {toBnDigits(products.length)}টি)।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
