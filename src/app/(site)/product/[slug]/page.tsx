import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getApprovedReviews, getCatalog, getSiteSettings } from "@/lib/store";
import { discountPercent, formatPrice, toBnDigits } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";
import { ProductActions } from "@/components/ProductActions";
import { ProductReviews } from "@/components/ProductReviews";
import { ProductSection } from "@/components/ProductSection";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  return { title: p?.name ?? "ঘড়ি", description: p?.shortDesc };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const [{ categories, products }, settings, reviews] = await Promise.all([
    getCatalog(),
    getSiteSettings(),
    getApprovedReviews(slug),
  ]);
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const category = categories.find((c) => c.slug === p.category);
  const off = discountPercent(p.price, p.oldPrice);
  const related = products.filter((x) => x.category === p.category && x.slug !== p.slug);

  return (
    <>
      <div className="container-x py-6">
        <nav className="mb-4 text-sm text-stone-500">
          <Link href="/" className="hover:text-brand-dark">হোম</Link> /{" "}
          {category && (
            <>
              <Link href={`/category/${category.slug}`} className="hover:text-brand-dark">
                {category.name}
              </Link>{" "}
              /{" "}
            </>
          )}
          <span className="text-stone-800">{p.name}</span>
        </nav>

        <div className="grid gap-8 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6 md:grid-cols-2">
          <div className="group relative overflow-hidden rounded-xl">
            <ProductImage product={p} size="lg" />
            {off > 0 && (
              <span className="absolute top-3 left-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
                {toBnDigits(off)}% ছাড়
              </span>
            )}
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">{p.name}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-amber-500">{"★".repeat(Math.round(p.rating))}</span>
              <span className="text-stone-500">
                {toBnDigits(p.rating)} ({toBnDigits(p.reviews)} রিভিউ)
              </span>
              <span
                className={`ml-1 rounded px-2 py-0.5 text-xs font-semibold ${
                  p.stock ? "bg-green-100 text-leaf" : "bg-red-100 text-red-700"
                }`}
              >
                {p.stock ? "স্টকে আছে" : "স্টক আউট"}
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-ink">{formatPrice(p.price)}</span>
              {p.oldPrice && <span className="text-lg text-stone-400 line-through">{formatPrice(p.oldPrice)}</span>}
              <span className="text-sm text-stone-500">· {p.unit}</span>
            </div>
            <p className="text-stone-600">{p.shortDesc}</p>

            <dl className="grid grid-cols-1 gap-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-stone-500">মুভমেন্ট</dt>
                <dd className="font-semibold text-ink">{p.movement}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">ম্যাটেরিয়াল</dt>
                <dd className="font-semibold text-ink">{p.material}</dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">ওয়ারেন্টি</dt>
                <dd className="font-semibold text-ink">{p.warranty}</dd>
              </div>
            </dl>

            <ProductActions slug={p.slug} name={p.name} stock={p.stock} />

            <ul className="space-y-1.5 rounded-xl border border-brand/25 bg-brand-light p-4 text-sm text-stone-800">
              <li>💵 <b>ক্যাশ অন ডেলিভারি:</b> পণ্য হাতে পেয়ে, চেক করে মূল্য পরিশোধ করুন</li>
              <li>🚚 ঢাকার ভিতরে ডেলিভারি চার্জ {formatPrice(settings.deliveryCharge.insideDhaka)}</li>
              <li>📦 ঢাকার বাইরে ডেলিভারি চার্জ {formatPrice(settings.deliveryCharge.outsideDhaka)}</li>
            </ul>
          </div>
        </div>

        {(p.description.length > 0 || p.features.length > 0) && (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:col-span-2">
              <h2 className="mb-3 border-b pb-2 text-lg font-bold text-ink">ঘড়ির বিবরণ</h2>
              <div className="space-y-3 leading-relaxed text-stone-700">
                {p.description.map((d, idx) => (
                  <p key={idx}>{d}</p>
                ))}
              </div>
            </section>
            <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 border-b pb-2 text-lg font-bold text-ink">বিশেষ বৈশিষ্ট্য</h2>
              <ul className="space-y-2 text-stone-700">
                {p.features.map((f, idx) => (
                  <li key={idx}>✅ {f}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
      <ProductReviews productSlug={p.slug} initialReviews={reviews} />
      <ProductSection
        title="একই ক্যাটাগরির আরও ঘড়ি"
        products={related}
        href={category ? `/category/${category.slug}` : undefined}
      />
    </>
  );
}
