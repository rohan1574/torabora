"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { getMainCategories, getSubcategories } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { useWishlist } from "@/lib/wishlist-store";
import { useStore } from "./StoreProvider";
import { Logo } from "./Logo";
import { CartDrawer } from "./CartDrawer";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, PhoneIcon, SearchIcon } from "./icons";

export function Header() {
  const { settings, categories } = useStore();
  const mainCategories = getMainCategories(categories);
  const { count, subtotal } = useCart();
  const { count: wishlistCount } = useWishlist();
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
        placeholder="Search clocks… (e.g. Wall, Wooden, Digital, Azan)"
        className="w-full px-4 py-2 text-sm outline-none"
        aria-label="Search clocks"
      />
      <button type="submit" className="bg-ink px-4 text-[#e6c465] hover:bg-brand-dark hover:text-white" aria-label="Search">
        <SearchIcon />
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-ink text-xs text-stone-200">
        <div className="container-x flex items-center justify-between py-1.5">
          <span>
            🚚 Free delivery on orders over {formatPrice(settings.freeDeliveryMin)} · Cash on Delivery nationwide
          </span>
          <a href={`tel:${settings.phone}`} className="hidden items-center gap-1 text-[#e6c465] sm:flex">
            <PhoneIcon className="h-3.5 w-3.5" /> {settings.phone}
          </a>
        </div>
      </div>

      <div className="container-x flex items-center gap-3 py-3">
        <button className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <MenuIcon />
        </button>
        <Logo />
        <div className="mx-4 hidden flex-1 md:block">{searchBox}</div>
        <div className="ml-auto flex items-center gap-4">
          <Link
            href="/wishlist"
            className="flex items-center gap-1.5 text-stone-700 transition hover:text-rose-500"
            aria-label="Wishlist"
          >
            <span className="relative">
              <HeartIcon className="h-6 w-6 sm:h-7 sm:w-7" filled={wishlistCount > 0} />
              <span className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                {wishlistCount}
              </span>
            </span>
            <span className="hidden text-sm font-semibold sm:inline">Wishlist</span>
          </Link>
          <a href={`tel:${settings.phone}`} className="hidden items-center gap-2 lg:flex">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-light text-brand-dark">
              <PhoneIcon />
            </span>
            <span className="text-xs leading-tight text-stone-500">
              Call to order
              <span className="block text-sm font-bold text-ink">{settings.phone}</span>
            </span>
          </a>
          <button onClick={() => setCartOpen(true)} className="flex items-center gap-2" aria-label="View cart">
            <span className="relative">
              <CartIcon className="h-7 w-7 text-stone-700" />
              <span className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {count}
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
              Home
            </Link>
          </li>
          <li>
            <Link href="/shop" className="block px-3 py-2.5 hover:bg-brand-dark hover:text-white">
              All Products
            </Link>
          </li>
          {mainCategories.map((c) => {
            const subs = getSubcategories(categories, c.slug);
            return (
              <li key={c.slug} className="group relative">
                <Link
                  href={`/category/${c.slug}`}
                  className="flex items-center gap-1 px-3 py-2.5 hover:bg-brand-dark hover:text-white"
                >
                  <span>{c.name}</span>
                  {subs.length > 0 && <span className="text-[10px] opacity-70">▾</span>}
                </Link>
                {subs.length > 0 && (
                  <div className="invisible absolute top-full left-0 z-50 min-w-52 rounded-b-xl border border-stone-200 bg-white py-2 text-stone-800 opacity-0 shadow-xl transition group-hover:visible group-hover:opacity-100">
                    {subs.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/category/${sub.slug}`}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium hover:bg-brand-light hover:text-brand-dark"
                      >
                        <span>{sub.emoji}</span>
                        <span>{sub.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
          <li className="ml-auto">
            <Link href="/reviews" className="block px-3 py-2.5 text-[#e6c465] hover:bg-brand-dark hover:text-white">
              Reviews
            </Link>
          </li>
          <li>
            <Link href="/about" className="block px-3 py-2.5 text-[#e6c465] hover:bg-brand-dark hover:text-white">
              About
            </Link>
          </li>
          <li>
            <Link href="/contact" className="block px-3 py-2.5 text-[#e6c465] hover:bg-brand-dark hover:text-white">
              Contact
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
              <button onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <CloseIcon />
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto py-2" onClick={() => setMenuOpen(false)}>
              <li>
                <Link href="/" className="block px-5 py-3 hover:bg-brand-light">
                  🏠 Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="block px-5 py-3 hover:bg-brand-light">
                  🛍️ All Clocks
                </Link>
              </li>
              {mainCategories.map((c) => {
                const subs = getSubcategories(categories, c.slug);
                return (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="block px-5 py-2.5 font-semibold hover:bg-brand-light">
                      {c.emoji} {c.name}
                    </Link>
                    {subs.length > 0 && (
                      <ul className="border-l border-stone-200 ml-8 mb-1 space-y-0.5">
                        {subs.map((sub) => (
                          <li key={sub.slug}>
                            <Link href={`/category/${sub.slug}`} className="block px-3 py-1.5 text-sm text-stone-600 hover:bg-brand-light hover:text-brand-dark">
                              {sub.emoji} {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
              <li>
                <Link href="/reviews" className="block px-5 py-3 hover:bg-brand-light">
                  ⭐ Reviews
                </Link>
              </li>
              <li>
                <Link href="/about" className="block px-5 py-3 hover:bg-brand-light">
                  ℹ️ About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="block px-5 py-3 hover:bg-brand-light">
                  📞 Contact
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
