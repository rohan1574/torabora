"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClockVisual } from "./ClockVisual";
import type { ClockVariant } from "@/data/products";

type Slide = {
  badge: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  bg: string;
  clock: { variant: ClockVariant; dialColor: string; frameColor: string; handColor: string };
};

const slides: Slide[] = [
  {
    badge: "প্রিমিয়াম কালেকশন · ক্যাশ অন ডেলিভারি",
    title: "সময় সাজুক রাজকীয় আভিজাত্যে",
    text: "নিঃশব্দ সুইপ কোয়ার্টজ মুভমেন্ট ও সোনালি ফিনিশের আধুনিক দেয়াল ঘড়ি।",
    cta: "দেয়াল ঘড়ি দেখুন",
    href: "/category/wall-clock",
    bg: "linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)",
    clock: { variant: "wall-roman", dialColor: "#14241C", frameColor: "#D4AF37", handColor: "#F6E08D" },
  },
  {
    badge: "ড্রয়িং রুমের শোভা · ২ বছরের ওয়ারেন্টি",
    title: "লাক্সারি সানবার্স্ট কালেকশন",
    text: "বিয়ে, গৃহপ্রবেশ বা অফিস ডেকোরেশনের জন্য সেরা স্টেটমেন্ট ওয়াল ক্লক।",
    cta: "লাক্সারি ঘড়ি কিনুন",
    href: "/category/luxury-clock",
    bg: "linear-gradient(125deg,#1c1917 0%,#3a2e14 60%,#b8860b 100%)",
    clock: { variant: "wall-sunburst", dialColor: "#1C1917", frameColor: "#E2BE57", handColor: "#F6E08D" },
  },
  {
    badge: "আধুনিক প্রযুক্তি · সারা দেশে ডেলিভারি",
    title: "ইসলামিক আজান ও ডিজিটাল LED",
    text: "৫ ওয়াক্ত নামাজের সময়, হিজরি তারিখ ও অটো-ব্রাইটনেসসহ স্মার্ট ঘড়ি।",
    cta: "এখনই অর্ডার করুন",
    href: "/category/islamic-clock",
    bg: "linear-gradient(125deg,#0B1F16 0%,#1B4332 60%,#2D6A4F 100%)",
    clock: { variant: "islamic-azan", dialColor: "#0F2A1E", frameColor: "#C59B27", handColor: "#86EFAC" },
  },
];

export function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-md">
      <div className="flex transition-transform duration-700" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s) => (
          <div
            key={s.title}
            className="flex min-h-64 w-full shrink-0 items-center justify-between gap-6 p-6 text-white sm:min-h-88 sm:p-12"
            style={{ background: s.bg }}
          >
            <div className="max-w-lg">
              <span className="inline-block rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide">
                {s.badge}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{s.title}</h1>
              <p className="mt-3 text-sm text-white/85 sm:text-base">{s.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={s.href}
                  className="rounded-full bg-[#e6c465] px-6 py-2.5 text-sm font-bold text-ink shadow transition hover:bg-[#f0d382]"
                >
                  {s.cta}
                </Link>
                <Link
                  href="/shop"
                  className="rounded-full border border-white/35 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  সব কালেকশন
                </Link>
              </div>
            </div>
            <div className="hidden h-48 w-48 shrink-0 drop-shadow-2xl sm:block md:h-60 md:w-60 lg:h-64 lg:w-64">
              <ClockVisual {...s.clock} />
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
        {slides.map((s, idx) => (
          <button
            key={s.title}
            onClick={() => setI(idx)}
            className={`h-2.5 rounded-full transition-all ${idx === i ? "w-8 bg-[#e6c465]" : "w-2.5 bg-white/45"}`}
            aria-label={`স্লাইড ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
