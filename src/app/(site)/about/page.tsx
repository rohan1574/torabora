import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl font-bold text-ink">About {settings.nameEn}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-stone-700">
        <p>
          <b>{settings.nameEn}</b> is a modern online timepiece store offering curated wall clocks,
          solid wooden clocks, table clocks, digital LED displays, vintage pendulums, and Islamic Azan clocks.
        </p>
        <p>
          Every clock is built with reliable, whisper-quiet quartz movements and durable finishes. Before shipping,
          each piece is individually inspected for time accuracy, smooth hand sweep, and protective double-box packaging.
        </p>
        <p>
          We ship nationwide across Bangladesh with <b>Cash on Delivery</b> — no advance payment required.
          Inspect your order at delivery and pay with complete peace of mind.
        </p>
      </div>
    </div>
  );
}
