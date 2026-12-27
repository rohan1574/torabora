"use client";

import { useState } from "react";
import type { Category, ClockVariant, Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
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
    unit: "12 inch",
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
    warranty: "1 Year Machine Warranty",
    movement: "Silent Sweep Quartz",
    material: "Metal Frame & Glass",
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
    if (!dbConfigured) return notify("Please configure Supabase first.", true);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");
      setForm((prev) => ({ ...prev, image: data.url }));
      notify("Image uploaded!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", true);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConfigured) return notify("Please configure Supabase first.", true);
    if (!form.category) return notify("Please create a category first.", true);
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
      if (!res.ok) throw new Error(data.error ?? "Could not save product");
      notify(editingSlug ? "Product updated!" : "Product added!");
      setFormOpen(false);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStock(p: Product) {
    if (!dbConfigured) return notify("Please configure Supabase first.", true);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: !p.stock }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not update stock");
      notify(!p.stock ? "Marked in stock." : "Marked out of stock.");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(p.slug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not delete product");
      notify("Product deleted.");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  return (
    <div className="space-y-4">
      <div className="admin-card flex flex-wrap items-center gap-2 rounded-2xl p-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="admin-input min-w-[180px] flex-1"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-input)] px-3 py-2 text-sm text-[var(--adm-text)] outline-none"
        >
          <option value="all">All Categories</option>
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
          + Add Product
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className="admin-card space-y-4 rounded-2xl border-blue-500/50 p-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-3">
            <h2 className="text-lg font-bold">
              {editingSlug ? "Edit Product" : "Add New Product"}
            </h2>
            <button type="button" onClick={() => setFormOpen(false)} className="text-sm text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
              Close ✕
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Product Name *</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="admin-input" placeholder="e.g. Royal Gold Wall Clock" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Category *</span>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="admin-input">
                {categories
                  .filter((c) => !c.parentSlug)
                  .map((main) => {
                    const subs = categories.filter((c) => c.parentSlug === main.slug);
                    return (
                      <optgroup key={main.slug} label={`${main.emoji} ${main.name}`}>
                        <option value={main.slug}>{main.emoji} {main.name} (Main)</option>
                        {subs.map((sub) => (
                          <option key={sub.slug} value={sub.slug}>
                            ↳ {sub.emoji} {sub.name}
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Price (৳) *</span>
              <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Old Price (for discount badge)</span>
              <input type="number" min="0" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Size / Dimensions</span>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="admin-input" placeholder="14 inch" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Movement</span>
              <input value={form.movement} onChange={(e) => setForm({ ...form, movement: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Material</span>
              <input value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Warranty</span>
              <input value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">URL Slug (optional)</span>
              <input
                disabled={Boolean(editingSlug)}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="admin-input disabled:opacity-50"
                placeholder="royal-gold-clock"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Short Description</span>
              <input value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} className="admin-input" placeholder="One-line product summary" />
            </label>
          </div>

          <div className="grid gap-4 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-bold">📸 Product Image Upload (Supabase Storage)</p>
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
              {uploading && <p className="text-xs text-blue-400">Uploading…</p>}
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="admin-input"
                placeholder="Or paste an image URL (blank uses SVG clock)"
              />
              {form.image && (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.image} alt="preview" className="h-16 w-16 rounded-md border border-[var(--adm-border)] object-cover" />
                  <button type="button" onClick={() => setForm({ ...form, image: "" })} className="text-xs text-rose-400 hover:underline">
                    Remove image
                  </button>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold">🎨 Fallback SVG Clock Style</p>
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
                  Dial
                  <input type="color" value={form.dialColor} onChange={(e) => setForm({ ...form, dialColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
                <label className="text-[11px] text-[var(--adm-muted)]">
                  Frame
                  <input type="color" value={form.frameColor} onChange={(e) => setForm({ ...form, frameColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
                <label className="text-[11px] text-[var(--adm-muted)]">
                  Hands
                  <input type="color" value={form.handColor} onChange={(e) => setForm({ ...form, handColor: e.target.value })} className="mt-1 h-8 w-full rounded border border-[var(--adm-border)] bg-[var(--adm-input)]" />
                </label>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Description (one paragraph per line)</span>
              <textarea rows={3} value={form.descriptionText} onChange={(e) => setForm({ ...form, descriptionText: e.target.value })} className="admin-input" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Features (one bullet per line)</span>
              <textarea rows={3} value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} className="admin-input" />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.checked })} className="accent-blue-500" />
              In Stock
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-blue-500" />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.bestSeller} onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })} className="accent-blue-500" />
              Best Seller
            </label>
          </div>

          <div className="flex gap-2">
            <button disabled={saving} className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
              {saving ? "Saving…" : editingSlug ? "Save Changes" : "Publish Product"}
            </button>
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-[var(--adm-border)] px-4 py-2.5 text-sm hover:bg-[var(--adm-hover)]">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-card overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[var(--adm-border)] bg-[var(--adm-card-soft)] text-xs text-[var(--adm-muted)]">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3 text-right">Actions</th>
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
                          {p.unit} {p.bestSeller ? "· 🔥 Best" : ""} {p.featured ? "· ⭐ Featured" : ""}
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
                      {p.stock ? "In Stock" : "Out of Stock"}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-card)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--adm-hover)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p)}
                        className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--adm-muted)]">
                  No products found (total {products.length}).
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
