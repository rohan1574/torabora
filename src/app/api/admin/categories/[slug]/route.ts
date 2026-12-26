import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase";

type Ctx = { params: Promise<{ slug: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  const { slug } = await params;
  let body: { name?: string; emoji?: string; color?: string; sort_order?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim()) update.name = body.name.trim();
  if (typeof body.emoji === "string") update.emoji = body.emoji.trim() || "🕰️";
  if (typeof body.color === "string") update.color = body.color.trim() || "#F5EFE0";
  if (body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))) {
    update.sort_order = Math.floor(Number(body.sort_order));
  }

  const { data, error } = await sb
    .from("categories")
    .update(update)
    .eq("slug", slug)
    .select("*")
    .single();
  if (error) return Response.json({ error: error.message }, { status: 500 });

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ category: data });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  const { slug } = await params;
  const { error } = await sb.from("categories").delete().eq("slug", slug);
  if (error) {
    if (error.code === "23503") {
      return Response.json(
        { error: "এই ক্যাটাগরিতে এখনো ঘড়ি আছে। আগে ঘড়িগুলো অন্য ক্যাটাগরিতে সরান বা মুছুন।" },
        { status: 409 },
      );
    }
    return Response.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
