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
  if (typeof body.title === "string" && body.title.trim()) update.title = body.title.trim();
  if (typeof body.description === "string") update.description = body.description.trim();
  if (Array.isArray(body.productSlugs)) update.product_slugs = body.productSlugs.filter(Boolean);
  if (body.bundlePrice !== undefined) update.bundle_price = Math.max(0, Math.round(Number(body.bundlePrice) || 0));
  if (body.regularPrice !== undefined) update.regular_price = Math.max(0, Math.round(Number(body.regularPrice) || 0));
  if ("image" in body) update.image = typeof body.image === "string" && body.image.trim() ? body.image.trim() : null;
  if (typeof body.active === "boolean") update.active = body.active;
  if (body.sortOrder !== undefined) update.sort_order = Math.floor(Number(body.sortOrder) || 0);

  const { error } = await sb.from("bundles").update(update).eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("bundles", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { id } = await params;
  const { error } = await sb.from("bundles").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("bundles", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
