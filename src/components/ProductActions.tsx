"use client";

import { useState } from "react";
import { useStore } from "./StoreProvider";
import { AddToCartButton } from "./AddToCartButton";
import { QtyControl } from "./QtyControl";
import { WishlistButton } from "./WishlistButton";
import { PhoneIcon, WhatsAppIcon } from "./icons";

export function ProductActions({ slug, name, stock }: { slug: string; name: string; stock: boolean }) {
  const { settings } = useStore();
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold">Quantity:</span>
        <QtyControl value={qty} onChange={(n) => setQty(Math.max(1, n))} size="lg" />
        <WishlistButton slug={slug} variant="button" className="ml-auto" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <AddToCartButton slug={slug} qty={qty} disabled={!stock} className="py-3 text-base" />
        <AddToCartButton slug={slug} qty={qty} variant="buy" disabled={!stock} className="py-3 text-base">
          {stock ? "Order Cash on Delivery" : "Out of Stock"}
        </AddToCartButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={`tel:${settings.phone}`}
          className="flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white py-3 font-semibold text-stone-800 hover:bg-stone-100"
        >
          <PhoneIcon /> Call to Order
        </a>
        <a
          href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hi, I would like to order "${name}".`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-md bg-[#25D366] py-3 font-semibold text-white hover:opacity-95"
        >
          <WhatsAppIcon className="h-5 w-5" /> WhatsApp Order
        </a>
      </div>
    </div>
  );
}
