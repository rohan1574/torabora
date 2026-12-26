"use client";

import Link from "next/link";
import { cart, useCart } from "@/lib/cart-store";
import { formatPrice, toBnDigits } from "@/lib/format";
import { CloseIcon } from "./icons";
import { ProductImage } from "./ProductImage";
import { QtyControl } from "./QtyControl";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, count, subtotal } = useCart();
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-black/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        className={`absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between bg-ink px-4 py-3 text-white">
          <h2 className="font-bold">🛒 আপনার কার্ট ({toBnDigits(count)})</h2>
          <button onClick={onClose} aria-label="কার্ট বন্ধ করুন">
            <CloseIcon />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="grid flex-1 place-items-center p-6 text-center text-stone-500">
            <div>
              <div className="text-5xl">🕰️</div>
              <p className="mt-2">আপনার কার্ট খালি</p>
              <Link href="/shop" onClick={onClose} className="mt-4 inline-block rounded-md bg-brand px-4 py-2 font-semibold text-white">
                ঘড়ি দেখুন
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-y-auto">
              {lines.map(({ product: p, qty }) => (
                <li key={p.slug} className="flex gap-3 p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md">
                    <ProductImage product={p} size="sm" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold leading-tight">{p.name}</p>
                    <p className="text-xs text-stone-500">
                      {p.unit} · {formatPrice(p.price)}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <QtyControl value={qty} onChange={(n) => cart.setQty(p.slug, n)} />
                      <span className="font-bold text-ink">{formatPrice(p.price * qty)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => cart.remove(p.slug)}
                    className="self-start text-stone-400 hover:text-red-600"
                    aria-label="সরান"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t p-4">
              <div className="flex justify-between font-bold">
                <span>সাবটোটাল</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-stone-500">💵 ক্যাশ অন ডেলিভারি উপলব্ধ</p>
              <Link
                href="/cart"
                onClick={onClose}
                className="block rounded-md border border-brand py-2.5 text-center font-semibold text-brand-dark hover:bg-brand-light"
              >
                কার্ট দেখুন
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="block rounded-md bg-ink py-2.5 text-center font-semibold text-white hover:bg-brand-dark"
              >
                অর্ডার সম্পন্ন করুন
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
