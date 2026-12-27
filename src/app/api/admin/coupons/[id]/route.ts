import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (typeof body.active === "boolean") update.active = body.active;
  if (body.discountType === "percent" || body.discountType === "fixed") update.discount_type = body.discountType;
  if (body.discountValue !== undefined) update.discount_value = Math.max(1, Math.round(Number(body.discountValue) || 1));
  if (body.minOrder !== undefined) update.min_order = Math.max(0, Math.round(Number(body.minOrder) || 0));
  if ("maxUses" in body) update.max_uses = body.maxUses && Number(body.maxUses) > 0 ? Math.floor(Number(body.maxUses)) : null;
  if ("expiresAt" in body) update.expires_at = body.expiresAt ? new Date(String(body.expiresAt)).toISOString() : null;

  const { error } = await sb.from("coupons").update(update).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  const { error } = await sb.from("coupons").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
