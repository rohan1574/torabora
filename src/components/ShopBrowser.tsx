"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getCategoryTreeSlugs, getMainCategories, getSubcategories } from "@/lib/categories";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

type Sort = "default" | "low" | "high" | "discount";

export function ShopBrowser() {
  const { categories, products } = useStore();
  const q = (useSearchParams().get("q") ?? "").trim().toLowerCase();
  const [cat, setCat] = useState("all");
  const [sub, setSub] = useState("all");
  const [sort, setSort] = useState<Sort>("default");

  const mainCategories = getMainCategories(categories);
  const activeSubs = cat !== "all" ? getSubcategories(categories, cat) : [];
  const allowedSlugs =
    sub !== "all"
      ? new Set([sub])
      : cat !== "all"
        ? getCategoryTreeSlugs(categories, cat)
        : null;

  let list = products.filter((p) => {
    const inCat = !allowedSlugs || allowedSlugs.has(p.category);
    const catName = categories.find((c) => c.slug === p.category)?.name ?? "";
    const match =
      !q ||
      `${p.name} ${p.shortDesc} ${p.material} ${p.movement} ${catName} ${p.slug}`.toLowerCase().includes(q);
    return inCat && match;
  });
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  if (sort === "discount")
    list = [...list].sort(
      (a, b) => (b.oldPrice ?? b.price) - b.price - ((a.oldPrice ?? a.price) - a.price),
    );

  return (
    <>
      {q && (
        <p className="mb-3 text-stone-600">
          {list.length} {list.length === 1 ? "result" : "results"} for &ldquo;{q}&rdquo;
        </p>
      )}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {[{ slug: "all", name: "All", emoji: "🛍️" }, ...mainCategories].map((c) => (
          <button
            key={c.slug}
            onClick={() => {
              setCat(c.slug);
              setSub("all");
            }}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              cat === c.slug
                ? "border-ink bg-ink text-[#e6c465]"
                : "border-stone-300 bg-white hover:border-brand"
            }`}
          >
            {c.emoji} {c.name}
          </button>
        ))}
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="ml-auto rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm"
          aria-label="Sort products"
        >
          <option value="default">Default</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="discount">Biggest Discount</option>
        </select>
      </div>

      {activeSubs.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSub("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              sub === "all" ? "border-brand bg-brand text-white" : "border-stone-300 bg-white hover:border-brand"
            }`}
          >
            All Subcategories
          </button>
          {activeSubs.map((s) => (
            <button
              key={s.slug}
              onClick={() => setSub(s.slug)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                sub === s.slug ? "border-brand bg-brand text-white" : "border-stone-300 bg-white hover:border-brand"
              }`}
            >
              {s.emoji} {s.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-stone-500">No products found.</p>}
    </>
  );
}
