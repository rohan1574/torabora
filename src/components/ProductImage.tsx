import Image from "next/image";
import type { Product } from "@/data/products";
import { ClockVisual } from "./ClockVisual";

export function ProductImage({ product, size = "md" }: { product: Product; size?: "sm" | "md" | "lg" }) {
  if (product.image) {
    const isSupabaseOrLocal =
      product.image.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(product.image);
    return (
      <div className={`relative w-full overflow-hidden bg-stone-50 ${size === "sm" ? "h-full" : "aspect-square"}`}>
        {isSupabaseOrLocal ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width:768px) 50vw, 25vw"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        )}
      </div>
    );
  }
  const pad = size === "lg" ? "p-10 sm:p-14" : size === "sm" ? "p-1.5" : "p-6 sm:p-7";
  return (
    <div
      className={`grid w-full place-items-center overflow-hidden ${size === "sm" ? "h-full" : "aspect-square"} ${pad}`}
      style={{ background: product.bg }}
      role="img"
      aria-label={product.name}
    >
      <ClockVisual
        variant={product.variant}
        dialColor={product.dialColor}
        frameColor={product.frameColor}
        handColor={product.handColor}
        className="h-full w-full drop-shadow-xl transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
