import Link from "next/link";
import { getMainCategories, getSubcategories } from "@/lib/categories";
import { getActiveBanners, getActiveBundles, getAllApprovedReviews, getCatalog, getSiteSettings } from "@/lib/store";
import { HeroSlider } from "@/components/HeroSlider";
import { BundleOffersSection } from "@/components/BundleOffersSection";
import { ProductSection } from "@/components/ProductSection";
import { StoreReviewsSection } from "@/components/StoreReviewsSection";
import { ClockVisual } from "@/components/ClockVisual";

const features = [
  { icon: "🔇", title: "Silent Sweep Movement", text: "Zero ticking noise" },
  { icon: "🛡️", title: "Official Warranty", text: "6 months to 2 years" },
  { icon: "💵", title: "Cash on Delivery", text: "Pay when you receive" },
  { icon: "🚚", title: "Nationwide Delivery", text: "Safe double-box in 2–5 days" },
];

export default async function Home() {
  const [{ categories, products }, settings, banners, bundles, reviews] = await Promise.all([
    getCatalog(),
    getSiteSettings(),
    getActiveBanners(),
    getActiveBundles(),
    getAllApprovedReviews(6),
  ]);
  const featured = products.filter((p) => p.featured);
  const best = products.filter((p) => p.bestSeller);
  const offers = products.filter((p) => p.oldPrice && p.oldPrice > p.price).slice(0, 10);

  return (
    <>
      <section className="container-x pt-4 sm:pt-6">
        <HeroSlider banners={banners} />
      </section>

      <section className="container-x grid grid-cols-2 gap-3 py-6 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-3 sm:p-4">
            <span className="text-3xl">{f.icon}</span>
            <div>
              <p className="text-sm font-bold text-ink sm:text-base">{f.title}</p>
              <p className="text-xs text-stone-500">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      {categories.length > 0 && (() => {
        const mainCats = getMainCategories(categories);
        return (
          <section className="container-x py-4">
            <h2 className="mb-4 text-center text-xl font-bold text-ink sm:text-2xl">Shop by Category</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {mainCats.map((c) => {
                const subCount = getSubcategories(categories, c.slug).length;
                return (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    className="group flex flex-col items-center gap-2 rounded-2xl border border-stone-200/80 p-5 text-center transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
                    style={{ background: c.color }}
                  >
                    <span className="text-4xl transition-transform group-hover:scale-110 sm:text-5xl">{c.emoji}</span>
                    <span className="text-sm font-bold text-ink sm:text-base">{c.name}</span>
                    {subCount > 0 && (
                      <span className="text-[11px] text-stone-600">{subCount} subcategories</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })()}

      <BundleOffersSection bundles={bundles} />

      <ProductSection title="🔥 Best Sellers" products={best} href="/shop" />

      <section className="container-x py-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/category/wooden-clock"
            className="group flex items-center justify-between overflow-hidden rounded-2xl p-6 text-white shadow-sm"
            style={{ background: "linear-gradient(120deg,#3B2314,#7C4F2B)" }}
          >
            <div>
              <p className="text-sm text-amber-100/90">Handcrafted Collection</p>
              <p className="mt-1 text-2xl font-extrabold">Solid Wooden Clocks</p>
              <span className="mt-4 inline-block rounded-full bg-[#e6c465] px-4 py-1.5 text-sm font-bold text-ink">
                Explore Collection →
              </span>
            </div>
            <div className="h-28 w-28 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32">
              <ClockVisual variant="wooden-square" dialColor="#F6EFE2" frameColor="#54331A" handColor="#2E1C0E" />
            </div>
          </Link>
          <Link
            href="/category/digital-clock"
            className="group flex items-center justify-between overflow-hidden rounded-2xl p-6 text-white shadow-sm"
            style={{ background: "linear-gradient(120deg,#0F172A,#1E3A5F)" }}
          >
            <div>
              <p className="text-sm text-sky-200/90">Smart Desk & Wall</p>
              <p className="mt-1 text-2xl font-extrabold">Digital LED Clocks</p>
              <span className="mt-4 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-bold text-slate-900">
                Shop Now →
              </span>
            </div>
            <div className="h-28 w-28 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32">
              <ClockVisual variant="digital-led" dialColor="#0B1218" frameColor="#1F2933" handColor="#38BDF8" />
            </div>
          </Link>
        </div>
      </section>

      <ProductSection title="⭐ Popular Collection" products={featured} href="/shop" />
      <ProductSection title="🏷️ Special Offers" products={offers} href="/shop" />

      <StoreReviewsSection reviews={reviews} showForm compact />

      <section className="container-x py-8">
        <div className="rounded-2xl border border-brand/25 bg-brand-light p-6 text-center sm:p-10">
          <h2 className="text-xl font-bold text-ink sm:text-2xl">Why Shop with {settings.nameEn}?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-stone-700">
            Every clock is carefully tested for accuracy, smooth hand movement, and finish before dispatch.
            We deliver nationwide in protective double-box packaging with Cash on Delivery — check your clock first, then pay.
          </p>
        </div>
      </section>
    </>
  );
}
