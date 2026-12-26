import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";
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
  shipping: number;
  total: number;
  created_at: string;
};

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  const { data, error } = await sb
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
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
    shipping: Number(r.shipping),
    total: Number(r.total),
    createdAt: r.created_at,
  }));
  return Response.json({ orders });
}
