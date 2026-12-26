"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-store";
import { toBnDigits } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { CartIcon, GridIcon, HomeIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export function FloatingButtons() {
  const { settings } = useStore();
  const { count } = useCart();
  const path = usePathname();
  const item = (active: boolean) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${active ? "text-brand-dark font-semibold" : "text-stone-600"}`;

  return (
    <>
      <div className="fixed right-4 bottom-20 z-30 flex flex-col gap-3 lg:bottom-6">
        <a
          href={`https://wa.me/${settings.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110"
          aria-label="WhatsApp-এ মেসেজ দিন"
        >
          <WhatsAppIcon />
        </a>
        <a
          href={`tel:${settings.phone}`}
          className="grid h-14 w-14 place-items-center rounded-full bg-ink text-[#e6c465] shadow-lg transition hover:scale-110"
          aria-label="কল করুন"
        >
          <PhoneIcon className="h-6 w-6" />
        </a>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.06)] lg:hidden">
        <Link href="/" className={item(path === "/")}>
          <HomeIcon />
          হোম
        </Link>
        <Link href="/shop" className={item(path.startsWith("/shop") || path.startsWith("/category"))}>
          <GridIcon />
          ঘড়ি
        </Link>
        <button onClick={() => window.dispatchEvent(new Event("cart:open"))} className={item(path === "/cart")}>
          <span className="relative">
            <CartIcon />
            <span className="absolute -top-1.5 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
              {toBnDigits(count)}
            </span>
          </span>
          কার্ট
        </button>
        <a href={`tel:${settings.phone}`} className={item(false)}>
          <PhoneIcon className="h-6 w-6" />
          কল
        </a>
      </nav>
    </>
  );
}
