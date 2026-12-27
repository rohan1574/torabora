"use client";

import { useWishlist, wishlist } from "@/lib/wishlist-store";
import { HeartIcon } from "./icons";

export function WishlistButton({
  slug,
  variant = "icon",
  className = "",
}: {
  slug: string;
  variant?: "icon" | "button";
  className?: string;
}) {
  const { slugs } = useWishlist();
  const saved = slugs.includes(slug);

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => wishlist.toggle(slug)}
        className={`flex items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold transition ${
          saved
            ? "border-rose-500 bg-rose-50 text-rose-600"
            : "border-stone-300 bg-white text-stone-700 hover:border-rose-400 hover:text-rose-600"
        } ${className}`}
      >
        <HeartIcon className="h-4 w-4" filled={saved} />
        <span>{saved ? "Saved in Wishlist" : "Add to Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        wishlist.toggle(slug);
      }}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      className={`grid h-8 w-8 place-items-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-110 ${
        saved ? "text-rose-500" : "text-stone-500 hover:text-rose-500"
      } ${className}`}
    >
      <HeartIcon className="h-4 w-4" filled={saved} />
    </button>
  );
}
