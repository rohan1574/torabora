"use client";

import { useState } from "react";
import type { Category } from "@/data/products";

export type AdminCategory = Category & { sort_order?: number };

export function AdminCategoriesTab({
  categories,
  dbConfigured,
  onReload,
  notify,
}: {
  categories: AdminCategory[];
  dbConfigured: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [emoji, setEmoji] = useState("🕰️");
  const [color, setColor] = useState("#F5EFE0");
  const [sortOrder, setSortOrder] = useState("0");
  const [saving, setSaving] = useState(false);

  function reset() {
    setEditingSlug(null);
    setName("");
    setSlug("");
    setEmoji("🕰️");
    setColor("#F5EFE0");
    setSortOrder(String(categories.length));
  }

  function startEdit(c: AdminCategory) {
    setEditingSlug(c.slug);
    setName(c.name);
    setSlug(c.slug);
    setEmoji(c.emoji);
    setColor(c.color);
    setSortOrder(String(c.sort_order ?? 0));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConfigured) return notify("আগে Supabase সেটআপ করুন।", true);
    setSaving(true);
    try {
      const url = editingSlug
        ? `/api/admin/categories/${encodeURIComponent(editingSlug)}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: editingSlug ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: editingSlug ? undefined : slug || undefined,
          emoji,
          color,
          sort_order: Number(sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "সেভ করা যায়নি");
      notify(editingSlug ? "ক্যাটাগরি আপডেট হয়েছে!" : "নতুন ক্যাটাগরি যোগ হয়েছে!");
      reset();
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(targetSlug: string, targetName: string) {
    if (!confirm(`"${targetName}" ক্যাটাগরি মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(targetSlug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "মুছে ফেলা যায়নি");
      notify("ক্যাটাগরি মুছে ফেলা হয়েছে।");
      if (editingSlug === targetSlug) reset();
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">
          {editingSlug ? "ক্যাটাগরি এডিট করুন" : "নতুন ক্যাটাগরি যোগ করুন"}
        </h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">ক্যাটাগরির নাম *</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="admin-input" placeholder="যেমন: স্মার্ট ঘড়ি" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">URL Slug (ঐচ্ছিক, ইংরেজি)</span>
          <input
            value={slug}
            disabled={Boolean(editingSlug)}
            onChange={(e) => setSlug(e.target.value)}
            className="admin-input disabled:opacity-50"
            placeholder="smart-clock"
          />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ইমোজি</span>
            <input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="admin-input text-center" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">রং</span>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-[38px] w-full cursor-pointer rounded-lg border border-[var(--adm-border)] bg-[var(--adm-input)] p-1" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ক্রম</span>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="admin-input" />
          </label>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            disabled={saving || !dbConfigured}
            className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "সেভ হচ্ছে…" : editingSlug ? "আপডেট করুন" : "যোগ করুন"}
          </button>
          {editingSlug && (
            <button type="button" onClick={reset} className="rounded-lg border border-[var(--adm-border)] px-3 text-sm hover:bg-[var(--adm-hover)]">
              বাতিল
            </button>
          )}
        </div>
      </form>

      <div className="admin-card rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-base font-bold">সব ক্যাটাগরি ({categories.length})</h2>
        {categories.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">এখনো কোনো ক্যাটাগরি নেই।</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {categories.map((c) => (
              <div
                key={c.slug}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-12 w-12 place-items-center rounded-xl text-2xl"
                    style={{ background: c.color }}
                  >
                    {c.emoji}
                  </span>
                  <div>
                    <p className="font-bold">{c.name}</p>
                    <p className="font-mono text-xs text-[var(--adm-muted)]">/{c.slug}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(c)}
                    className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-card)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--adm-hover)]"
                  >
                    এডিট
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(c.slug, c.name)}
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
