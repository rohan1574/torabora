import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryTreeSlugs, getMainCategories, getSubcategories } from "@/lib/categories";
import { getCatalog } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { categories } = await getCatalog();
  return { title: categories.find((c) => c.slug === slug)?.name ?? "Category" };
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const { categories, products } = await getCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const mainCategories = getMainCategories(categories);
  const parent = category.parentSlug
    ? categories.find((c) => c.slug === category.parentSlug)
    : null;
  const directSubs = getSubcategories(categories, category.parentSlug ? category.parentSlug : category.slug);
  const allowedSlugs = getCategoryTreeSlugs(categories, slug);
  const items = products.filter((p) => allowedSlugs.has(p.category));

  return (
    <div className="container-x py-6">
      <nav className="mb-4 text-sm text-stone-500">
        <Link href="/" className="hover:text-brand-dark">Home</Link> /{" "}
        {parent && (
          <>
            <Link href={`/category/${parent.slug}`} className="hover:text-brand-dark">
              {parent.name}
            </Link>{" "}
            /{" "}
          </>
        )}
        <span className="text-stone-800">{category.name}</span>
      </nav>

      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-stone-200/70 p-5" style={{ background: category.color }}>
        <span className="text-5xl">{category.emoji}</span>
        <div>
          <h1 className="text-2xl font-bold text-ink">{category.name}</h1>
          <p className="text-sm text-stone-600">
            {items.length} {items.length === 1 ? "product" : "products"} available
          </p>
        </div>
      </div>

      {directSubs.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          <Link
            href={`/category/${parent ? parent.slug : category.slug}`}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              !parent ? "border-ink bg-ink text-[#e6c465]" : "border-stone-300 bg-white hover:border-brand"
            }`}
          >
            All {parent ? parent.name : category.name}
          </Link>
          {directSubs.map((sub) => (
            <Link
              key={sub.slug}
              href={`/category/${sub.slug}`}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                sub.slug === slug ? "border-ink bg-ink text-[#e6c465]" : "border-stone-300 bg-white hover:border-brand"
              }`}
            >
              {sub.emoji} {sub.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <h2 className="mb-2 font-bold text-ink">All Categories</h2>
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1">
            {mainCategories.map((c) => {
              const isActive = c.slug === slug || c.slug === category.parentSlug;
              return (
                <li key={c.slug} className="shrink-0">
                  <Link
                    href={`/category/${c.slug}`}
                    className={`block rounded-md px-3 py-2 text-sm transition ${
                      isActive ? "bg-ink font-semibold text-[#e6c465]" : "bg-white hover:bg-brand-light"
                    }`}
                  >
                    {c.emoji} {c.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
        <div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
          {items.length === 0 && (
            <p className="col-span-full py-10 text-center text-stone-500">No products in this category yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
