import Link from "next/link";
import { getCatalog, getSiteSettings } from "@/lib/store";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingButtons } from "@/components/FloatingButtons";

export default async function NotFound() {
  const [settings, catalog] = await Promise.all([getSiteSettings(), getCatalog()]);
  return (
    <StoreProvider value={{ settings, categories: catalog.categories, products: catalog.products }}>
      <Header />
      <main className="flex-1">
        <div className="container-x py-20 text-center">
          <div className="text-6xl">🕰️</div>
          <h1 className="mt-3 text-2xl font-bold">পেজটি খুঁজে পাওয়া যায়নি</h1>
          <Link href="/" className="mt-5 inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
            হোমে ফিরে যান
          </Link>
        </div>
      </main>
      <Footer />
      <FloatingButtons />
    </StoreProvider>
  );
}
