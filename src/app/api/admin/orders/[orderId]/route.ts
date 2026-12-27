import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { OrderStatus } from "@/lib/types";

const VALID_STATUS = new Set<OrderStatus>(["pending", "confirmed", "shipped", "delivered", "cancelled"]);
type Ctx = { params: Promise<{ orderId: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { orderId } = await params;
  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const status = String(body.status ?? "") as OrderStatus;
  if (!VALID_STATUS.has(status)) {
    return Response.json({ error: "Invalid order status." }, { status: 400 });
  }

  const { error } = await sb.from("orders").update({ status }).eq("order_id", orderId);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true, status });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { orderId } = await params;
  const { error } = await sb.from("orders").delete().eq("order_id", orderId);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
