import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { mapProductRow, type ProductRow } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

type Ctx = { params: Promise<{ slug: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { slug } = await params;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.name === "string" && body.name.trim()) update.name = body.name.trim();
  if (typeof body.category === "string" && body.category.trim()) update.category = body.category.trim();
  if (body.price !== undefined && Number.isFinite(Number(body.price))) update.price = Math.round(Number(body.price));
  if ("oldPrice" in body) {
    const val = body.oldPrice;
    update.old_price = val !== null && val !== undefined && String(val) !== "" && Number(val) > 0 ? Math.round(Number(val)) : null;
  }
  if (typeof body.unit === "string") update.unit = body.unit.trim() || "12 inch";
  if (typeof body.emoji === "string") update.emoji = body.emoji.trim() || "🕰️";
  if (typeof body.variant === "string") update.variant = body.variant.trim() || "wall-minimal";
  if (typeof body.dialColor === "string") update.dial_color = body.dialColor.trim();
  if (typeof body.frameColor === "string") update.frame_color = body.frameColor.trim();
  if (typeof body.handColor === "string") update.hand_color = body.handColor.trim();
  if (typeof body.bg === "string") update.bg = body.bg.trim();
  if ("image" in body) update.image = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;
  if (typeof body.stock === "boolean") update.stock = body.stock;
  if (typeof body.featured === "boolean") update.featured = body.featured;
  if (typeof body.bestSeller === "boolean") update.best_seller = body.bestSeller;
  if (typeof body.warranty === "string") update.warranty = body.warranty.trim();
  if (typeof body.movement === "string") update.movement = body.movement.trim();
  if (typeof body.material === "string") update.material = body.material.trim();
  if (typeof body.shortDesc === "string") update.short_desc = body.shortDesc.trim();
  if (Array.isArray(body.description)) update.description = body.description.map(String).map((s) => s.trim()).filter(Boolean);
  if (Array.isArray(body.features)) update.features = body.features.map(String).map((s) => s.trim()).filter(Boolean);

  const { data, error } = await sb
    .from("products")
    .update(update)
    .eq("slug", slug)
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ product: mapProductRow(data as ProductRow) });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { slug } = await params;
  const { error } = await sb.from("products").delete().eq("slug", slug);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
