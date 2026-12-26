"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toBnDigits } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

type Sort = "default" | "low" | "high" | "discount";

export function ShopBrowser() {
  const { categories, products } = useStore();
  const q = (useSearchParams().get("q") ?? "").trim().toLowerCase();
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<Sort>("default");

  let list = products.filter((p) => {
    const inCat = cat === "all" || p.category === cat;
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
          &ldquo;{q}&rdquo; এর জন্য {toBnDigits(list.length)}টি ফলাফল
        </p>
      )}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[{ slug: "all", name: "সব", emoji: "🕰️" }, ...categories].map((c) => (
          <button
            key={c.slug}
            onClick={() => setCat(c.slug)}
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
          aria-label="সাজান"
        >
          <option value="default">ডিফল্ট</option>
          <option value="low">দাম: কম থেকে বেশি</option>
          <option value="high">দাম: বেশি থেকে কম</option>
          <option value="discount">সবচেয়ে বেশি ছাড়</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-stone-500">কোনো ঘড়ি পাওয়া যায়নি।</p>}
    </>
  );
}
