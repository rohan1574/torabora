import { requireAdmin } from "@/lib/admin-auth";
import { deliveryCharge, type Zone } from "@/lib/order";
import { getLiveCatalog, getLiveSiteSettings } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendTelegramOrderAlert } from "@/lib/telegram";
import type { OrderLine, OrderRecord, OrderStatus } from "@/lib/types";

type OrderRow = {
  order_id: string;
  payment_method: string;
  status: string;
  name: string;
  phone: string;
  address: string;
  zone: string;
  note: string;
  items: unknown;
  subtotal: number;
  coupon_code?: string | null;
  discount?: number;
  shipping: number;
  total: number;
  created_at: string;
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const orders: OrderRecord[] = ((data as OrderRow[]) ?? []).map((r) => ({
    orderId: r.order_id,
    paymentMethod: "COD",
    status: r.status as OrderStatus,
    name: r.name,
    phone: r.phone,
    address: r.address,
    zone: r.zone === "outside" ? "outside" : "inside",
    note: r.note || "",
    items: Array.isArray(r.items) ? (r.items as OrderLine[]) : [],
    subtotal: Number(r.subtotal),
    couponCode: r.coupon_code ?? null,
    discount: Number(r.discount ?? 0),
    shipping: Number(r.shipping),
    total: Number(r.total),
    createdAt: r.created_at,
  }));
  return Response.json({ orders });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: {
    name?: string;
    phone?: string;
    address?: string;
    zone?: Zone;
    note?: string;
    status?: OrderStatus;
    items?: { slug: string; qty: number }[];
  };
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
  const status: OrderStatus =
    body.status && ["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(body.status)
      ? body.status
      : "confirmed";

  if (!name || !phone || !address) {
    return Response.json({ error: "Name, phone, and address are required." }, { status: 400 });
  }

  const [{ products }, settings] = await Promise.all([getLiveCatalog(), getLiveSiteSettings()]);
  const lines = (body.items ?? []).flatMap((i) => {
    const p = products.find((x) => x.slug === i.slug);
    const qty = Math.floor(Number(i.qty));
    return p && qty > 0 && qty <= 50 ? [{ slug: p.slug, name: p.name, price: p.price, qty }] : [];
  });
  if (!lines.length) {
    return Response.json({ error: "Please select at least 1 product." }, { status: 400 });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = deliveryCharge(zone, subtotal, settings);
  const total = subtotal + shipping;
  const orderId = `TB${Date.now().toString().slice(-8)}`;

  const { error } = await sb.from("orders").insert({
    order_id: orderId,
    payment_method: "COD",
    status,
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
  if (error) return Response.json({ error: error.message }, { status: 500 });

  try {
    await sendTelegramOrderAlert({
      orderId,
      name,
      phone,
      address,
      zone,
      note: note ? `${note} (Admin entry)` : "Admin manual entry",
      items: lines,
      subtotal,
      shipping,
      total,
      siteUrl: settings.url,
      shopName: settings.nameEn,
    });
  } catch {}

  return Response.json({ orderId, total }, { status: 201 });
}
