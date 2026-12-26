import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/store";
import { toBnDigits } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { categories } = await getCatalog();
  return { title: categories.find((c) => c.slug === slug)?.name ?? "ক্যাটাগরি" };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const { categories, products } = await getCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const items = products.filter((p) => p.category === slug);

  return (
    <div className="container-x py-6">
      <nav className="mb-4 text-sm text-stone-500">
        <Link href="/" className="hover:text-brand-dark">হোম</Link> /{" "}
        <span className="text-stone-800">{category.name}</span>
      </nav>
      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-stone-200/70 p-5" style={{ background: category.color }}>
        <span className="text-5xl">{category.emoji}</span>
        <div>
          <h1 className="text-2xl font-bold text-ink">{category.name}</h1>
          <p className="text-sm text-stone-600">মোট {toBnDigits(items.length)}টি ঘড়ি</p>
        </div>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <h2 className="mb-2 font-bold text-ink">সব ক্যাটাগরি</h2>
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1">
            {categories.map((c) => (
              <li key={c.slug} className="shrink-0">
                <Link
                  href={`/category/${c.slug}`}
                  className={`block rounded-md px-3 py-2 text-sm transition ${
                    c.slug === slug ? "bg-ink font-semibold text-[#e6c465]" : "bg-white hover:bg-brand-light"
                  }`}
                >
                  {c.emoji} {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
          {items.length === 0 && (
            <p className="col-span-full py-10 text-center text-stone-500">এই ক্যাটাগরিতে এখনো কোনো ঘড়ি নেই।</p>
          )}
        </div>
      </div>
    </div>
  );
}
