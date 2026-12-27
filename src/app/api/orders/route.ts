import { BD_PHONE, deliveryCharge, type Zone } from "@/lib/order";
import { getLiveCatalog, getLiveSiteSettings } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendTelegramOrderAlert } from "@/lib/telegram";

type Body = {
  name?: string;
  phone?: string;
  address?: string;
  zone?: Zone;
  note?: string;
  items?: { slug: string; qty: number }[];
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const phone = (body.phone ?? "").replace(/[\s-]/g, "");
  const address = body.address?.trim() ?? "";
  const zone: Zone = body.zone === "outside" ? "outside" : "inside";
  const note = body.note?.trim() ?? "";

  if (!name || !address || !BD_PHONE.test(phone)) {
    return Response.json({ error: "নাম, সঠিক মোবাইল নম্বর ও ঠিকানা দিন" }, { status: 400 });
  }

  const [{ products }, settings] = await Promise.all([
    getLiveCatalog(),
    getLiveSiteSettings(),
  ]);

  // দাম ও স্টক ক্লায়েন্ট থেকে না নিয়ে সার্ভারে ডাটাবেস থেকে পুনরায় হিসাব করা হচ্ছে।
  const lines = (body.items ?? []).flatMap((i) => {
    const p = products.find((x) => x.slug === i.slug);
    const qty = Math.floor(Number(i.qty));
    return p && p.stock && qty > 0 && qty <= 50
      ? [{ slug: p.slug, name: p.name, price: p.price, qty }]
      : [];
  });
  if (!lines.length) {
    return Response.json({ error: "কার্ট খালি অথবা পণ্য স্টকে নেই" }, { status: 400 });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = deliveryCharge(zone, subtotal, settings);
  const total = subtotal + shipping;
  const orderId = `TB${Date.now().toString().slice(-8)}`;

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("orders").insert({
      order_id: orderId,
      payment_method: "COD",
      status: "pending",
      name,
      phone,
      address,
      zone,
      note,
      items: lines,
      subtotal,
      shipping,
      total,
    });
    if (error) {
      console.error("Failed to save order:", error);
      return Response.json({ error: "অর্ডার সেভ করা যায়নি। আবার চেষ্টা করুন।" }, { status: 500 });
    }
  } else {
    console.log(
      "New Torabora COD order (DB not configured yet):",
      JSON.stringify({ orderId, name, phone, address, zone, note, lines, subtotal, shipping, total }),
    );
  }

  // Telegram-এ ইনস্ট্যান্ট অর্ডার নোটিফিকেশন (সেটআপ করা থাকলে)
  try {
    await sendTelegramOrderAlert({
      orderId,
      name,
      phone,
      address,
      zone,
      note,
      items: lines,
      subtotal,
      shipping,
      total,
      siteUrl: settings.url,
      shopName: settings.nameEn,
    });
  } catch (err) {
    console.error("Telegram alert error:", err);
  }

  return Response.json({ orderId, total, paymentMethod: "COD" });
}
