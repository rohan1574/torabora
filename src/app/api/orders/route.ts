import { evaluateCoupon, mapCouponRow, type CouponRow } from "@/lib/coupon";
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
  couponCode?: string;
  items?: { slug: string; qty: number }[];
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const phone = (body.phone ?? "").replace(/[\s-]/g, "");
  const address = body.address?.trim() ?? "";
  const zone: Zone = body.zone === "outside" ? "outside" : "inside";
  const note = body.note?.trim() ?? "";
  const requestedCoupon = (body.couponCode ?? "").trim().toUpperCase();

  if (!name || !address || !BD_PHONE.test(phone)) {
    return Response.json({ error: "Please enter your name, valid phone number, and address." }, { status: 400 });
  }

  const [{ products }, settings] = await Promise.all([
    getLiveCatalog(),
    getLiveSiteSettings(),
  ]);

  const lines = (body.items ?? []).flatMap((i) => {
    const p = products.find((x) => x.slug === i.slug);
    const qty = Math.floor(Number(i.qty));
    return p && p.stock && qty > 0 && qty <= 50
      ? [{ slug: p.slug, name: p.name, price: p.price, qty }]
      : [];
  });
  if (!lines.length) {
    return Response.json({ error: "Your cart is empty or selected item is out of stock." }, { status: 400 });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = deliveryCharge(zone, subtotal, settings);
  const sb = getSupabaseAdmin();

  let couponCode: string | null = null;
  let discount = 0;
  let matchedCoupon: { id: string; usedCount: number } | null = null;

  if (requestedCoupon && sb) {
    const { data: couponData } = await sb
      .from("coupons")
      .select("*")
      .ilike("code", requestedCoupon)
      .maybeSingle<CouponRow>();
    if (couponData) {
      const coupon = mapCouponRow(couponData);
      const checked = evaluateCoupon(coupon, subtotal);
      if (checked.ok) {
        couponCode = coupon.code;
        discount = checked.discount;
        matchedCoupon = { id: coupon.id, usedCount: coupon.usedCount };
      }
    }
  }

  const total = Math.max(0, subtotal - discount) + shipping;
  const orderId = `TB${Date.now().toString().slice(-8)}`;

  if (sb) {
    const payload = {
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
      coupon_code: couponCode,
      discount,
      shipping,
      total,
    };
    let { error } = await sb.from("orders").insert(payload);

    // migration_v2.sql রান না করা থাকলেও অর্ডার যেন ব্যর্থ না হয়
    if (error && /coupon_code|discount/.test(error.message)) {
      const fallbackTotal = subtotal + shipping;
      const res = await sb.from("orders").insert({
        order_id: orderId,
        payment_method: "COD",
        status: "pending",
        name,
        phone,
        address,
        zone,
        note: couponCode ? `${note} [Coupon: ${couponCode}]`.trim() : note,
        items: lines,
        subtotal,
        shipping,
        total: fallbackTotal,
      });
      error = res.error;
    }

    if (error) {
      console.error("Failed to save order:", error);
      return Response.json({ error: "Could not save your order. Please try again." }, { status: 500 });
    }

    if (matchedCoupon) {
      await sb
        .from("coupons")
        .update({ used_count: matchedCoupon.usedCount + 1 })
        .eq("id", matchedCoupon.id);
    }
  } else {
    console.log(
      "New Torabora COD order (DB not configured yet):",
      JSON.stringify({ orderId, name, phone, address, zone, note, lines, subtotal, couponCode, discount, shipping, total }),
    );
  }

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
      couponCode,
      discount,
      shipping,
      total,
      siteUrl: settings.url,
      shopName: settings.nameEn,
    });
  } catch (err) {
    console.error("Telegram alert error:", err);
  }

  return Response.json({ orderId, total, discount, couponCode, paymentMethod: "COD" });
}
