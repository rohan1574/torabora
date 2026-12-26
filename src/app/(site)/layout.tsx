import { getCatalog, getSiteSettings } from "@/lib/store";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingButtons } from "@/components/FloatingButtons";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, catalog] = await Promise.all([getSiteSettings(), getCatalog()]);
  return (
    <StoreProvider value={{ settings, categories: catalog.categories, products: catalog.products }}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingButtons />
    </StoreProvider>
  );
}
