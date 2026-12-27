import Link from "next/link";
import type { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductSection({ title, products, href }: { title: string; products: Product[]; href?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-x py-8">
      <div className="mb-5 flex items-center justify-between border-b-2 border-stone-200">
        <h2 className="-mb-0.5 border-b-2 border-brand pb-2 text-xl font-bold text-ink sm:text-2xl">{title}</h2>
        {href && (
          <Link href={href} className="pb-2 text-sm font-semibold text-brand-dark hover:underline">
            View all →
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
