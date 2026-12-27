"use client";

import Link from "next/link";
import { getMainCategories } from "@/lib/categories";
import { useStore } from "./StoreProvider";
import { Logo } from "./Logo";

export function Footer() {
  const { settings, categories } = useStore();
  const mainCategories = getMainCategories(categories);
  return (
    <footer className="mt-12 bg-ink pb-20 text-stone-300 lg:pb-0">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed">{settings.description}</p>
          <div className="mt-4 flex gap-2 text-xs">
            <a href={settings.social.facebook} className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-brand hover:text-white">
              Facebook
            </a>
            <a href={settings.social.youtube} className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-brand hover:text-white">
              YouTube
            </a>
            <a href={settings.social.instagram} className="rounded-full bg-white/10 px-3 py-1.5 hover:bg-brand hover:text-white">
              Instagram
            </a>
          </div>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Categories</h3>
          <ul className="space-y-2 text-sm">
            {mainCategories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-[#e6c465]">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/reviews" className="hover:text-[#e6c465]">Customer Reviews</Link></li>
            <li><Link href="/about" className="hover:text-[#e6c465]">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-[#e6c465]">Contact</Link></li>
            <li><Link href="/policy#warranty" className="hover:text-[#e6c465]">Warranty Policy</Link></li>
            <li><Link href="/policy#delivery" className="hover:text-[#e6c465]">Delivery Information</Link></li>
            <li><Link href="/policy#return" className="hover:text-[#e6c465]">Return & Refund Policy</Link></li>
            <li><Link href="/policy#privacy" className="hover:text-[#e6c465]">Privacy Policy</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">Contact</h3>
          <ul className="space-y-2 text-sm">
            <li>📍 {settings.address}</li>
            <li>
              📞{" "}
              <a href={`tel:${settings.phone}`} className="hover:text-[#e6c465]">
                {settings.phone}
              </a>
            </li>
            <li>
              ✉️{" "}
              <a href={`mailto:${settings.email}`} className="hover:text-[#e6c465]">
                {settings.email}
              </a>
            </li>
            <li>🕘 Open daily: 10:00 AM – 10:00 PM</li>
          </ul>
          <div className="mt-4 rounded-lg border border-[#e6c465]/25 bg-white/5 p-3 text-xs">
            💵 Payment Method: <b className="text-[#e6c465]">Cash on Delivery</b> (Pay when you receive your clock)
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-stone-400">
        © {settings.nameEn}. All rights reserved.
      </div>
    </footer>
  );
}
