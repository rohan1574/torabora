"use client";

import Link from "next/link";
import { useWishlist, wishlist } from "@/lib/wishlist-store";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { items } = useWishlist();

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Wishlist ({items.length})</h1>
          <p className="text-sm text-stone-500">Your saved favorite items</p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => wishlist.clear()}
            className="rounded-md border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            Clear Wishlist
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
          <div className="text-5xl">🤍</div>
          <p className="mt-3 font-medium text-stone-600">Your wishlist is empty.</p>
          <p className="mt-1 text-sm text-stone-500">Tap the heart icon on any product to save it here.</p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-md bg-ink px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
