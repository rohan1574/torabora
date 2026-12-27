import { revalidatePath, revalidateTag } from "next/cache";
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
  if (typeof body.badge === "string") update.badge = body.badge.trim();
  if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
  if (typeof body.subtitle === "string") update.subtitle = body.subtitle.trim();
  if (typeof body.ctaText === "string") update.cta_text = body.ctaText.trim() || "Shop Now";
  if (typeof body.ctaHref === "string") update.cta_href = body.ctaHref.trim() || "/shop";
  if (typeof body.bg === "string") update.bg = body.bg.trim();
  if ("image" in body) update.image = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;
  if (typeof body.variant === "string") update.variant = body.variant;
  if (typeof body.dialColor === "string") update.dial_color = body.dialColor;
  if (typeof body.frameColor === "string") update.frame_color = body.frameColor;
  if (typeof body.handColor === "string") update.hand_color = body.handColor;
  if (typeof body.active === "boolean") update.active = body.active;
  if (body.sortOrder !== undefined) update.sort_order = Math.floor(Number(body.sortOrder) || 0);

  const { error } = await sb.from("banners").update(update).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("banners", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  const { error } = await sb.from("banners").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("banners", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
