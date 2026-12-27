import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const cards = [
    { icon: "📞", title: "Phone", value: settings.phone, href: `tel:${settings.phone}` },
    { icon: "💬", title: "WhatsApp", value: "Message us", href: `https://wa.me/${settings.whatsapp}` },
    { icon: "✉️", title: "Email", value: settings.email, href: `mailto:${settings.email}` },
    { icon: "📍", title: "Address", value: settings.address },
  ];
  return (
    <div className="container-x max-w-4xl py-10">
      <h1 className="text-3xl font-bold text-ink">Contact Us</h1>
      <p className="mt-2 text-stone-600">
        Reach out anytime between 10:00 AM and 10:00 PM for orders, product questions, or warranty support.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((c) => {
          const body = (
            <>
              <span className="text-4xl">{c.icon}</span>
              <div>
                <p className="font-bold text-ink">{c.title}</p>
                <p className="text-stone-600">{c.value}</p>
              </div>
            </>
          );
          return c.href ? (
            <a
              key={c.title}
              href={c.href}
              className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-brand/50 hover:shadow-md"
            >
              {body}
            </a>
          ) : (
            <div key={c.title} className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );
}
