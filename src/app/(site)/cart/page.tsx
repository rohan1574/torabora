"use client";

import Link from "next/link";
import { cart, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";
import { QtyControl } from "@/components/QtyControl";

export default function CartPage() {
  const { lines, subtotal } = useCart();
  return (
    <div className="container-x py-6">
      <h1 className="mb-4 text-2xl font-bold text-ink">শপিং কার্ট</h1>
      {lines.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
          <div className="text-6xl">🕰️</div>
          <p className="mt-3 text-stone-600">আপনার কার্টে কোনো ঘড়ি নেই।</p>
          <Link href="/shop" className="mt-4 inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
            কেনাকাটা শুরু করুন
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <ul className="divide-y rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-2">
            {lines.map(({ product: p, qty }) => (
              <li key={p.slug} className="flex items-center gap-4 p-4">
                <Link href={`/product/${p.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                  <ProductImage product={p} size="sm" />
                </Link>
                <div className="flex-1">
                  <Link href={`/product/${p.slug}`} className="font-semibold text-ink hover:text-brand-dark">
                    {p.name}
                  </Link>
                  <p className="text-sm text-stone-500">
                    {p.unit} · {formatPrice(p.price)}
                  </p>
                  <div className="mt-2 flex items-center gap-4">
                    <QtyControl value={qty} onChange={(n) => cart.setQty(p.slug, n)} />
                    <button onClick={() => cart.remove(p.slug)} className="text-sm text-red-600 hover:underline">
                      মুছুন
                    </button>
                  </div>
                </div>
                <span className="font-bold text-ink">{formatPrice(p.price * qty)}</span>
              </li>
            ))}
          </ul>
          <div className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-ink">অর্ডার সারাংশ</h2>
            <div className="flex justify-between">
              <span>সাবটোটাল</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <p className="rounded-md bg-brand-light p-2.5 text-xs text-stone-700">
              💵 ক্যাশ অন ডেলিভারি — ডেলিভারি চার্জ চেকআউটে যোগ হবে।
            </p>
            <Link
              href="/checkout"
              className="block rounded-md bg-ink py-3 text-center font-semibold text-white hover:bg-brand-dark"
            >
              চেকআউট করুন
            </Link>
            <Link href="/shop" className="block text-center text-sm text-brand-dark hover:underline">
              ← আরও ঘড়ি দেখুন
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
