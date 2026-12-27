import Link from "next/link";
import { getActiveBanners, getActiveBundles, getCatalog, getSiteSettings } from "@/lib/store";
import { HeroSlider } from "@/components/HeroSlider";
import { BundleOffersSection } from "@/components/BundleOffersSection";
import { ProductSection } from "@/components/ProductSection";
import { ClockVisual } from "@/components/ClockVisual";

const features = [
  { icon: "🔇", title: "নিঃশব্দ সুইপ মেশিন", text: "কোনো বিরক্তিকর টিকটিক নেই" },
  { icon: "🛡️", title: "মেশিন ওয়ারেন্টি", text: "৬ মাস থেকে ২ বছর পর্যন্ত" },
  { icon: "💵", title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: "🚚", title: "সারা দেশে ডেলিভারি", text: "সুরক্ষিত বক্সে ২-৫ দিনে" },
];

export default async function Home() {
  const [{ categories, products }, settings, banners, bundles] = await Promise.all([
    getCatalog(),
    getSiteSettings(),
    getActiveBanners(),
    getActiveBundles(),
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

      {categories.length > 0 && (
        <section className="container-x py-4">
          <h2 className="mb-4 text-center text-xl font-bold text-ink sm:text-2xl">ক্যাটাগরি অনুযায়ী ঘড়ি</h2>
          <div className="grid grid-cols-4 gap-3 sm:gap-4 lg:grid-cols-8">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="group flex flex-col items-center gap-2 rounded-xl border border-stone-200/70 p-3 text-center transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md"
                style={{ background: c.color }}
              >
                <span className="text-3xl transition-transform group-hover:scale-110 sm:text-4xl">{c.emoji}</span>
                <span className="text-xs font-semibold text-ink sm:text-sm">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <BundleOffersSection bundles={bundles} />

      <ProductSection title="🔥 বেস্ট সেলার ঘড়ি" products={best} href="/shop" />

      <section className="container-x py-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/category/wooden-clock"
            className="group flex items-center justify-between overflow-hidden rounded-2xl p-6 text-white shadow-sm"
            style={{ background: "linear-gradient(120deg,#3B2314,#7C4F2B)" }}
          >
            <div>
              <p className="text-sm text-amber-100/90">হ্যান্ডক্রাফটেড কালেকশন</p>
              <p className="mt-1 text-2xl font-extrabold">সলিড উডেন ঘড়ি</p>
              <span className="mt-4 inline-block rounded-full bg-[#e6c465] px-4 py-1.5 text-sm font-bold text-ink">
                কালেকশন দেখুন →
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
              <p className="text-sm text-sky-200/90">স্মার্ট ডেস্ক ও দেয়াল</p>
              <p className="mt-1 text-2xl font-extrabold">ডিজিটাল LED ঘড়ি</p>
              <span className="mt-4 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-bold text-slate-900">
                দেখুন →
              </span>
            </div>
            <div className="h-28 w-28 shrink-0 transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32">
              <ClockVisual variant="digital-led" dialColor="#0B1218" frameColor="#1F2933" handColor="#38BDF8" />
            </div>
          </Link>
        </div>
      </section>

      <ProductSection title="⭐ জনপ্রিয় কালেকশন" products={featured} href="/shop" />
      <ProductSection title="🏷️ বিশেষ ছাড়ে" products={offers} href="/shop" />

      <section className="container-x py-8">
        <div className="rounded-2xl border border-brand/25 bg-brand-light p-6 text-center sm:p-10">
          <h2 className="text-xl font-bold text-ink sm:text-2xl">কেন {settings.name} থেকে ঘড়ি কিনবেন?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-stone-700">
            প্রতিটি ঘড়ি পাঠানোর আগে সময় নির্ভুলতা, কাঁটার চলাচল ও প্যাকেজিং ভালোভাবে পরীক্ষা করা হয়।
            ডাবল-প্রটেক্টিভ বক্সে সারা বাংলাদেশে ক্যাশ অন ডেলিভারিতে পাঠানো হয় — পণ্য হাতে পেয়ে, চেক করে তারপর মূল্য পরিশোধ করুন।
          </p>
        </div>
      </section>
    </>
  );
}
