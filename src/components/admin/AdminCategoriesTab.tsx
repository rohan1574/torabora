"use client";

import { useState } from "react";
import type { Category } from "@/data/products";
import { getMainCategories, getSubcategories } from "@/lib/categories";

export type AdminCategory = Category & { sort_order?: number };

export function AdminCategoriesTab({
  categories,
  dbConfigured,
  migrationMissing,
  onReload,
  notify,
}: {
  categories: AdminCategory[];
  dbConfigured: boolean;
  migrationMissing: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentSlug, setParentSlug] = useState("");
  const [emoji, setEmoji] = useState("🛍️");
  const [color, setColor] = useState("#F5EFE0");
  const [sortOrder, setSortOrder] = useState("0");
  const [saving, setSaving] = useState(false);

  const mainCategories = getMainCategories(categories);

  function reset() {
    setEditingSlug(null);
    setName("");
    setSlug("");
    setParentSlug("");
    setEmoji("🛍️");
    setColor("#F5EFE0");
    setSortOrder(String(mainCategories.length + 1));
  }

  function startSubcategory(parent: AdminCategory) {
    setEditingSlug(null);
    setName("");
    setSlug("");
    setParentSlug(parent.slug);
    setEmoji(parent.emoji);
    setColor(parent.color);
    setSortOrder(String(getSubcategories(categories, parent.slug).length + 1));
  }

  function startEdit(c: AdminCategory) {
    setEditingSlug(c.slug);
    setName(c.name);
    setSlug(c.slug);
    setParentSlug(c.parentSlug ?? "");
    setEmoji(c.emoji);
    setColor(c.color);
    setSortOrder(String(c.sort_order ?? 0));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConfigured) return notify("Please configure Supabase first.", true);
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
          parentSlug: parentSlug || null,
          emoji,
          color,
          sort_order: Number(sortOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save category");
      notify(
        editingSlug
          ? "Category updated!"
          : parentSlug
            ? "Subcategory added!"
            : "Main category added!",
      );
      reset();
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    } finally {
      setSaving(false);
    }
  }

  async function remove(targetSlug: string, targetName: string) {
    if (!confirm(`Delete category "${targetName}"?`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(targetSlug)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not delete category");
      notify("Category deleted.");
      if (editingSlug === targetSlug) reset();
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  return (
    <div className="space-y-4">
      {migrationMissing && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          To enable Subcategories and switch to your 5 main categories (<b>Fashion, Electronics, Gadgets, Dry Foods, Home Decor</b>), run{" "}
          <code>supabase/migration_v3.sql</code> once in Supabase <b>SQL Editor</b>.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
          <h2 className="text-base font-bold">
            {editingSlug
              ? "Edit Category"
              : parentSlug
                ? `Add Subcategory under "${categories.find((c) => c.slug === parentSlug)?.name ?? parentSlug}"`
                : "Add Category / Subcategory"}
          </h2>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Parent Category</span>
            <select
              value={parentSlug}
              onChange={(e) => setParentSlug(e.target.value)}
              className="admin-input"
            >
              <option value="">None (Main Category)</option>
              {mainCategories
                .filter((m) => m.slug !== editingSlug)
                .map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.emoji} {m.name} (Subcategory)
                  </option>
                ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">
              {parentSlug ? "Subcategory Name *" : "Category Name *"}
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="admin-input"
              placeholder={parentSlug ? "e.g. Men's Watches / Smartphones" : "e.g. Fashion"}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">URL Slug (optional)</span>
            <input
              value={slug}
              disabled={Boolean(editingSlug)}
              onChange={(e) => setSlug(e.target.value)}
              className="admin-input disabled:opacity-50"
              placeholder="mens-watches"
            />
          </label>

          <div className="grid grid-cols-3 gap-2">
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Emoji</span>
              <input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="admin-input text-center" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-[38px] w-full cursor-pointer rounded-lg border border-[var(--adm-border)] bg-[var(--adm-input)] p-1"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-[var(--adm-muted)]">Order</span>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="admin-input" />
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              disabled={saving || !dbConfigured}
              className="flex-1 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {saving
                ? "Saving…"
                : editingSlug
                  ? "Update"
                  : parentSlug
                    ? "Add Subcategory"
                    : "Add Main Category"}
            </button>
            {(editingSlug || parentSlug) && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-[var(--adm-border)] px-3 text-sm hover:bg-[var(--adm-hover)]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-card rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold">
              Categories & Subcategories ({mainCategories.length} main · {categories.length - mainCategories.length} sub)
            </h2>
          </div>

          {mainCategories.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--adm-muted)]">No categories yet.</p>
          ) : (
            <div className="space-y-3">
              {mainCategories.map((main) => {
                const subs = getSubcategories(categories, main.slug);
                return (
                  <div
                    key={main.slug}
                    className="rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-11 w-11 place-items-center rounded-xl text-2xl"
                          style={{ background: main.color }}
                        >
                          {main.emoji}
                        </span>
                        <div>
                          <p className="font-bold">{main.name}</p>
                          <p className="font-mono text-xs text-[var(--adm-muted)]">
                            /{main.slug} · {subs.length} {subs.length === 1 ? "subcategory" : "subcategories"}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => startSubcategory(main)}
                          className="rounded-md bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-600/30"
                        >
                          + Subcategory
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(main)}
                          className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-card)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--adm-hover)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(main.slug, main.name)}
                          className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {subs.length > 0 && (
                      <div className="mt-3 grid gap-2 border-t border-[var(--adm-border)] pt-3 sm:grid-cols-2">
                        {subs.map((sub) => (
                          <div
                            key={sub.slug}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[var(--adm-border)] bg-[var(--adm-card)] px-3 py-2"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <span className="text-lg">{sub.emoji}</span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold">{sub.name}</p>
                                <p className="truncate font-mono text-[10px] text-[var(--adm-muted)]">/{sub.slug}</p>
                              </div>
                            </div>
                            <div className="flex shrink-0 gap-1">
                              <button
                                type="button"
                                onClick={() => startEdit(sub)}
                                className="rounded px-2 py-0.5 text-[11px] font-semibold text-[var(--adm-muted)] hover:bg-[var(--adm-hover)] hover:text-[var(--adm-text)]"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => remove(sub.slug, sub.name)}
                                className="rounded px-2 py-0.5 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/20"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
