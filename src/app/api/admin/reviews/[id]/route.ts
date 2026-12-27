import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  let body: { approved?: boolean; comment?: string; rating?: number; customerName?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const update: Record<string, unknown> = {};
  if (typeof body.approved === "boolean") update.approved = body.approved;
  if (typeof body.comment === "string") update.comment = body.comment.trim();
  if (typeof body.customerName === "string") update.customer_name = body.customerName.trim();
  if (body.rating !== undefined) update.rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

  const { error } = await sb.from("reviews").update(update).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("reviews", { expire: 0 });
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  const { error } = await sb.from("reviews").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("reviews", { expire: 0 });
  return Response.json({ ok: true });
}
