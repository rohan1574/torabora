import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/ShopBrowser";

export const metadata: Metadata = { title: "All Clocks" };

export default function ShopPage() {
  return (
    <div className="container-x py-6">
      <h1 className="mb-4 text-2xl font-bold text-ink">All Clocks</h1>
      <Suspense fallback={<p className="py-10 text-center text-stone-500">Loading…</p>}>
        <ShopBrowser />
      </Suspense>
    </div>
  );
}
