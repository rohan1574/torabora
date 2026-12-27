import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { isValidSlug, toSlug } from "@/lib/slug";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  const { data, error } = await sb
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ categories: data ?? [] });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });

  let body: { slug?: string; name?: string; emoji?: string; color?: string; sort_order?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  if (!name) return Response.json({ error: "Category name is required." }, { status: 400 });

  const rawSlug = body.slug?.trim();
  const slug = rawSlug ? toSlug(rawSlug, "cat") : toSlug(name, "cat");
  if (!isValidSlug(slug)) {
    return Response.json({ error: "Invalid slug (use lowercase letters, numbers, and -)." }, { status: 400 });
  }

  const emoji = body.emoji?.trim() || "🕰️";
  const color = body.color?.trim() || "#F5EFE0";
  const sort_order = Number.isFinite(Number(body.sort_order)) ? Math.floor(Number(body.sort_order)) : 0;

  const { data, error } = await sb
    .from("categories")
    .insert({ slug, name, emoji, color, sort_order })
    .select("*")
    .single();
  if (error) {
    return Response.json(
      { error: error.code === "23505" ? "This slug already exists." : error.message },
      { status: error.code === "23505" ? 409 : 500 },
    );
  }

  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ category: data }, { status: 201 });
}
