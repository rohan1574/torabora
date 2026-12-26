import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/store";
import { toBnDigits } from "@/lib/format";

export const metadata: Metadata = { title: "যোগাযোগ" };

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const cards = [
    { icon: "📞", title: "ফোন", value: toBnDigits(settings.phone), href: `tel:${settings.phone}` },
    { icon: "💬", title: "WhatsApp", value: "মেসেজ দিন", href: `https://wa.me/${settings.whatsapp}` },
    { icon: "✉️", title: "ইমেইল", value: settings.email, href: `mailto:${settings.email}` },
    { icon: "📍", title: "ঠিকানা", value: settings.address },
  ];
  return (
    <div className="container-x max-w-4xl py-10">
      <h1 className="text-3xl font-bold text-ink">যোগাযোগ করুন</h1>
      <p className="mt-2 text-stone-600">
        যেকোনো প্রশ্ন বা ঘড়ি অর্ডারের জন্য প্রতিদিন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত আমাদের সাথে যোগাযোগ করুন।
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
