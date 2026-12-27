"use client";

import { useRouter } from "next/navigation";
import { cart } from "@/lib/cart-store";
import { discountPercent, formatPrice, toBnDigits } from "@/lib/format";
import type { BundleRecord } from "@/lib/types";
import { useStore } from "./StoreProvider";
import { ProductImage } from "./ProductImage";

export function BundleOffersSection({ bundles }: { bundles: BundleRecord[] }) {
  const { products } = useStore();
  const router = useRouter();

  if (bundles.length === 0) return null;

  return (
    <section className="container-x py-8">
      <div className="mb-5 flex items-center justify-between border-b-2 border-stone-200">
        <h2 className="-mb-0.5 border-b-2 border-brand pb-2 text-xl font-bold text-ink sm:text-2xl">
          🎁 বান্ডেল অফার
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bundles.map((b) => {
          const items = b.productSlugs
            .map((s) => products.find((p) => p.slug === s))
            .filter((x): x is NonNullable<typeof x> => Boolean(x));
          const off = discountPercent(b.bundlePrice, b.regularPrice);

          return (
            <div key={b.id} className="flex flex-col justify-between rounded-2xl border border-brand/30 bg-brand-light p-5 shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-ink">{b.title}</h3>
                  {off > 0 && (
                    <span className="shrink-0 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      {toBnDigits(off)}% ছাড়
                    </span>
                  )}
                </div>
                {b.description && <p className="mt-1 text-sm text-stone-600">{b.description}</p>}

                <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                  {items.map((p) => (
                    <div key={p.slug} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white">
                      <ProductImage product={p} size="sm" />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-stone-600">
                  {items.map((p) => p.name).join(" + ")}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-brand/20 pt-3">
                <div>
                  <span className="text-xl font-extrabold text-ink">{formatPrice(b.bundlePrice)}</span>
                  {b.regularPrice > b.bundlePrice && (
                    <span className="ml-2 text-sm text-stone-500 line-through">{formatPrice(b.regularPrice)}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    items.forEach((p) => cart.add(p.slug, 1, { openDrawer: false }));
                    router.push("/checkout");
                  }}
                  className="rounded-md bg-ink px-4 py-2 text-xs font-bold text-[#e6c465] hover:bg-brand-dark hover:text-white"
                >
                  অর্ডার করুন
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
