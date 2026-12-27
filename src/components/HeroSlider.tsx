"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { BannerRecord } from "@/lib/types";
import { ClockVisual } from "./ClockVisual";

export function HeroSlider({ banners }: { banners: BannerRecord[] }) {
  const [i, setI] = useState(0);
  const safeIndex = banners.length > 0 ? i % banners.length : 0;

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setI((v) => (v + 1) % banners.length), 5500);
    return () => clearInterval(t);
  }, [banners.length]);

  if (banners.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-md">
      <div className="flex transition-transform duration-700" style={{ transform: `translateX(-${safeIndex * 100}%)` }}>
        {banners.map((s) => (
          <div
            key={s.id}
            className="flex min-h-64 w-full shrink-0 items-center justify-between gap-6 p-6 text-white sm:min-h-88 sm:p-12"
            style={{ background: s.bg }}
          >
            <div className="max-w-lg">
              {s.badge && (
                <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                  {s.badge}
                </span>
              )}
              <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{s.title}</h1>
              {s.subtitle && <p className="mt-3 text-sm text-white/85 sm:text-base">{s.subtitle}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={s.ctaHref || "/shop"}
                  className="rounded-full bg-[#e6c465] px-6 py-2.5 text-sm font-bold text-ink shadow transition hover:bg-[#f0d382]"
                >
                  {s.ctaText || "Shop Now"}
                </Link>
                <Link
                  href="/shop"
                  className="rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  All Collections
                </Link>
              </div>
            </div>
            {s.image ? (
              <div className="hidden h-48 w-64 shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-2xl sm:block md:h-60 md:w-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt={s.title} className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="hidden h-48 w-48 shrink-0 drop-shadow-2xl sm:block md:h-60 md:w-60 lg:h-64 lg:w-64">
                <ClockVisual
                  variant={s.variant}
                  dialColor={s.dialColor}
                  frameColor={s.frameColor}
                  handColor={s.handColor}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {banners.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setI(idx)}
              className={`h-2.5 rounded-full transition-all ${idx === safeIndex ? "w-8 bg-[#e6c465]" : "w-2.5 bg-white/45"}`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
