import Link from "next/link";
import type { Product } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { AddToCartButton } from "./AddToCartButton";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.price, product.oldPrice);
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md">
      <Link href={`/product/${product.slug}`} className="relative block">
        <ProductImage product={product} />
        <WishlistButton slug={product.slug} className="absolute top-2 right-2 z-10" />
        {off > 0 && (
          <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            -{off}%
          </span>
        )}
        {!product.stock && (
          <span className="absolute inset-x-0 bottom-0 bg-black/70 py-1 text-center text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={`/product/${product.slug}`} className="line-clamp-2 min-h-[2.75rem] font-semibold text-stone-800 hover:text-brand-dark">
          {product.name}
        </Link>
        <p className="text-xs text-stone-500">
          {product.unit} · {product.movement}
        </p>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-bold text-ink">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="text-sm text-stone-400 line-through">{formatPrice(product.oldPrice)}</span>}
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <AddToCartButton slug={product.slug} disabled={!product.stock} className="px-2 text-xs sm:text-sm">
            Add to Cart
          </AddToCartButton>
          <AddToCartButton slug={product.slug} variant="buy" disabled={!product.stock} className="px-2 text-xs sm:text-sm" />
        </div>
      </div>
    </div>
  );
}
