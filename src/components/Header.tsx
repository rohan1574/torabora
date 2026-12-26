"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { formatPrice, toBnDigits } from "@/lib/format";
import { useStore } from "./StoreProvider";
import { Logo } from "./Logo";
import { CartDrawer } from "./CartDrawer";
import { CartIcon, CloseIcon, MenuIcon, PhoneIcon, SearchIcon } from "./icons";

export function Header() {
  const { settings, categories } = useStore();
  const { count, subtotal } = useCart();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const open = () => setCartOpen(true);
    window.addEventListener("cart:added", open);
    window.addEventListener("cart:open", open);
    return () => {
      window.removeEventListener("cart:added", open);
      window.removeEventListener("cart:open", open);
    };
  }, []);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
    setMenuOpen(false);
  };

  const searchBox = (
    <form onSubmit={search} className="flex w-full overflow-hidden rounded-full border-2 border-stone-300 bg-white focus-within:border-brand">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ঘড়ি খুঁজুন… (যেমন: দেয়াল, ডিজিটাল, উডেন, আজান)"
        className="w-full px-4 py-2 text-sm outline-none"
        aria-label="ঘড়ি খুঁজুন"
      />
      <button type="submit" className="bg-ink px-4 text-[#e6c465] hover:bg-brand-dark hover:text-white" aria-label="খুঁজুন">
        <SearchIcon />
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-ink text-xs text-stone-200">
        <div className="container-x flex items-center justify-between py-1.5">
          <span>
            🚚 {toBnDigits(settings.freeDeliveryMin)} টাকার বেশি অর্ডারে ফ্রি ডেলিভারি · সারা দেশে ক্যাশ অন ডেলিভারি
          </span>
          <a href={`tel:${settings.phone}`} className="hidden items-center gap-1 text-[#e6c465] sm:flex">
            <PhoneIcon className="h-3.5 w-3.5" /> {toBnDigits(settings.phone)}
          </a>
        </div>
      </div>

      <div className="container-x flex items-center gap-3 py-3">
        <button className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="মেনু খুলুন">
          <MenuIcon />
        </button>
        <Logo />
        <div className="mx-4 hidden flex-1 md:block">{searchBox}</div>
        <div className="ml-auto flex items-center gap-4">
          <a href={`tel:${settings.phone}`} className="hidden items-center gap-2 lg:flex">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-light text-brand-dark">
              <PhoneIcon />
            </span>
            <span className="text-xs leading-tight text-stone-500">
              অর্ডার করতে কল করুন
              <span className="block text-sm font-bold text-ink">{toBnDigits(settings.phone)}</span>
            </span>
          </a>
          <button onClick={() => setCartOpen(true)} className="flex items-center gap-2" aria-label="কার্ট দেখুন">
            <span className="relative">
              <CartIcon className="h-7 w-7 text-stone-700" />
              <span className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {toBnDigits(count)}
              </span>
            </span>
            <span className="hidden text-sm font-bold text-ink sm:block">{formatPrice(subtotal)}</span>
          </button>
        </div>
      </div>
      <div className="container-x pb-3 md:hidden">{searchBox}</div>

      <nav className="hidden border-t border-stone-200 bg-ink lg:block">
        <ul className="container-x flex flex-wrap items-center gap-0.5 text-sm font-semibold text-stone-100">
          <li>
            <Link href="/" className="block px-3 py-2.5 hover:bg-brand-dark hover:text-white">
              হোম
            </Link>
          </li>
          <li>
            <Link href="/shop" className="block px-3 py-2.5 hover:bg-brand-dark hover:text-white">
              সব ঘড়ি
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} className="block px-3 py-2.5 hover:bg-brand-dark hover:text-white">
                {c.name}
              </Link>
            </li>
          ))}
          <li className="ml-auto">
            <Link href="/about" className="block px-3 py-2.5 text-[#e6c465] hover:bg-brand-dark hover:text-white">
              আমাদের সম্পর্কে
            </Link>
          </li>
          <li>
            <Link href="/contact" className="block px-3 py-2.5 text-[#e6c465] hover:bg-brand-dark hover:text-white">
              যোগাযোগ
            </Link>
          </li>
        </ul>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-4">
              <Logo />
              <button onClick={() => setMenuOpen(false)} aria-label="মেনু বন্ধ করুন">
                <CloseIcon />
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto py-2" onClick={() => setMenuOpen(false)}>
              <li>
                <Link href="/" className="block px-5 py-3 hover:bg-brand-light">
                  🏠 হোম
                </Link>
              </li>
              <li>
                <Link href="/shop" className="block px-5 py-3 hover:bg-brand-light">
                  🛍️ সব ঘড়ি
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="block px-5 py-3 hover:bg-brand-light">
                    {c.emoji} {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/about" className="block px-5 py-3 hover:bg-brand-light">
                  ℹ️ আমাদের সম্পর্কে
                </Link>
              </li>
              <li>
                <Link href="/contact" className="block px-5 py-3 hover:bg-brand-light">
                  📞 যোগাযোগ
                </Link>
              </li>
            </ul>
          </aside>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  );
}
